# =============================================================================
# Wavellite In-Browser WebAssembly Crystal Compiler, Formatter & LLD Driver
# =============================================================================
# Cross-compiled with `sol-vin/crystal@wasm32-emscripten` into `wavellite_compiler.wasm`.
# Embeds `Crystal::Compiler`, `Crystal.format`, `Crystal::VirtualFS` (`stdlib_vfs.zip`),
# LLVM 24 `WebAssembly` backend, and in-process `lld::wasm::link` (`wasm-ld`).
# Zero external executables (`crystal`, `emcc`, `wasm-ld`, `pkg-config`) are ever called.
# =============================================================================

require "log"
require "json"
require "file_utils"
require "compiler/requires"

struct Exception::CallStack
  def self.setup_crash_handler : Nil
  end
end

module Crystal::System::Signal
  def self.setup_default_handlers : Nil
  end
end

{% if flag?(:wasm) %}
  # Emscripten MEMFS inside an isolated WebWorker requires no OS file locks or chmod/chown syscalls.
  module Crystal::System::FileDescriptor
    private def system_lock(blocking : Bool, exclusive : Bool) : Nil
    end

    private def system_unlock : Nil
    end
  end

  module Crystal::System::File
    def self.chmod(path, mode) : Nil
    end

    def self.chown(path, uid : Int, gid : Int, follow_symlinks) : Nil
    end

    private def system_chown(uid : Int, gid : Int) : Nil
    end
  end

  module Crystal::System::Path
    def self.home : String
      ENV["HOME"]? || "/home/web_user"
    end
  end

  struct Crystal::System::Process
    def self.times
      ::Process::Tms.new(0.0, 0.0, 0.0, 0.0)
    end
  end
{% end %}

module Crystal::Config
  def self.linux_runtime_libc : String
    "musl"
  end
end

module Crystal::CrystalLibraryPath
  def self.default_paths : Array(String)
    paths = ENV.fetch("CRYSTAL_LIBRARY_PATH", "").split(Process::PATH_DELIMITER, remove_empty: true)
    CrystalPath.expand_paths(paths)
    paths
  end

  def self.paths : Array(String)
    default_paths
  end
end

class Crystal::Compiler
  private def run_dsymutil(filename) : Nil
  end
end

class Crystal::Program
  private def pkg_config(mod, static = false) : String?
    nil
  end
end

struct Crystal::CrystalPath
  def find(filename, relative_to = nil) : Array(String)
    WavelliteEmbeddedCompiler.check_cancel!
    res = previous_def(filename, relative_to)
    cnt = WavelliteEmbeddedCompiler.inc_files_resolved!(res.size)
    WavelliteEmbeddedCompiler.emit_subprogress("#{cnt} source files loaded", cnt, 0)
    res
  end
end

class Crystal::ProgressTracker
  def stage(name, &)
    WavelliteEmbeddedCompiler.check_cancel!
    WavelliteEmbeddedCompiler.on_stage_enter(@current_stage, STAGES, name)
    res = previous_def(name) do
      yield
    end
    WavelliteEmbeddedCompiler.check_cancel!
    res
  end

  def stage_progress=(val)
    previous_def(val)
    WavelliteEmbeddedCompiler.check_cancel!
    if tot = @stage_progress_total
      if tot > 0 && val.is_a?(Int32)
        cached = WavelliteEmbeddedCompiler.cached_units
        compiled = val - cached
        compiled = 0 if compiled < 0
        force = (val == tot) || (val == 1)
        detail = "#{val}/#{tot} modules (#{cached} cached, #{compiled} compiled)"
        WavelliteEmbeddedCompiler.emit_subprogress(detail, val, tot, force: force)
      end
    end
  end
end

class Crystal::MainVisitor
  def visit(node : Call)
    if WavelliteEmbeddedCompiler.tick_semantic_call!
      WavelliteEmbeddedCompiler.check_cancel!
      calls_k = WavelliteEmbeddedCompiler.semantic_calls // 1000
      WavelliteEmbeddedCompiler.emit_subprogress("analyzing call graph (#{calls_k}k dispatches)")
    end
    previous_def(node)
  end
end

class Crystal::CodeGenVisitor
  def target_def_fun(target_def, self_type)
    if WavelliteEmbeddedCompiler.tick_codegen_fun!
      WavelliteEmbeddedCompiler.check_cancel!
      WavelliteEmbeddedCompiler.emit_subprogress("emitting LLVM IR (#{WavelliteEmbeddedCompiler.codegen_funs} functions)")
    end
    previous_def(target_def, self_type)
  end

  {% if flag?(:wasm) %}
    # Iterative worklist for non-closure function body emission so Stage 12 (`Codegen (crystal)`)
    # stays at O(single-AST-depth) instead of recursing O(call-graph-depth) across browser V8's
    # ~1 MB WebWorker native execution call stack.
    private record DeferredFunBody,
      mangled_name : String,
      target_def : Def,
      self_type : Type,
      fun_module_info : ModuleInfo,
      typed_fun : LLVMTypedFunction,
      args : Array(Arg)

    @wavellite_codegen_depth : Int32 = 0
    @wavellite_deferred_bodies : Deque(DeferredFunBody)? = nil

    private def wavellite_deferred_queue : Deque(DeferredFunBody)
      @wavellite_deferred_bodies ||= Deque(DeferredFunBody).new
    end

    def codegen_fun(mangled_name, target_def, self_type, is_exported_fun = false, fun_module_info = type_module(self_type), is_fun_literal = false, is_closure = false)
      can_defer = !is_closure && !is_fun_literal && !is_exported_fun && !target_def.is_a?(External)
      if can_defer && @wavellite_codegen_depth > 0
        old_position = insert_block
        old_llvm_mod = @llvm_mod
        old_llvm_context = @llvm_context
        old_llvm_typer = @llvm_typer
        old_builder = self.builder
        old_debug_location = @current_debug_location
        old_fun = context.fun

        typed_res = with_cloned_context do
          context.type = self_type
          context.vars = LLVMVars.new
          context.block_context = nil

          @llvm_mod = fun_module_info.mod
          @llvm_context = @llvm_mod.context
          @llvm_typer = fun_module_info.typer
          @builder = fun_module_info.builder

          args = codegen_fun_signature(mangled_name, target_def, self_type, false, false)
          tf = LLVMTypedFunction.new(context.fun_type, context.fun)
          wavellite_deferred_queue << DeferredFunBody.new(mangled_name, target_def, self_type, fun_module_info, tf, args)
          tf
        end

        @last = llvm_nil
        @llvm_mod = old_llvm_mod
        @llvm_context = old_llvm_context
        @llvm_typer = old_llvm_typer
        @builder = old_builder
        position_at_end old_position

        if @debug.line_numbers?
          if old_debug_location
            new_fun = context.fun
            context.fun = old_fun
            set_current_debug_location(old_debug_location)
            context.fun = new_fun
          else
            clear_current_debug_location
          end
        end

        return typed_res
      end

      @wavellite_codegen_depth += 1
      res = begin
        previous_def(mangled_name, target_def, self_type, is_exported_fun, fun_module_info, is_fun_literal, is_closure)
      ensure
        @wavellite_codegen_depth -= 1
      end

      if @wavellite_codegen_depth == 0
        wavellite_drain_deferred_bodies!
      end
      res
    end

    private def wavellite_drain_deferred_bodies! : Nil
      q = @wavellite_deferred_bodies
      return unless q && !q.empty?

      saved_last = @last
      saved_sret = @sret_value
      @wavellite_codegen_depth += 1
      begin
        while job = q.shift?
          wavellite_emit_deferred_body(job)
        end
      ensure
        @wavellite_codegen_depth -= 1
        @last = saved_last
        @sret_value = saved_sret
      end
    end

    private def wavellite_emit_deferred_body(job : DeferredFunBody) : Nil
      mangled_name = job.mangled_name
      target_def = job.target_def
      self_type = job.self_type
      fun_module_info = job.fun_module_info
      args = job.args

      old_position = insert_block
      old_entry_block = @entry_block
      old_alloca_block = @alloca_block
      old_ensure_exception_handlers = @ensure_exception_handlers
      old_rescue_block = @rescue_block
      old_catch_pad = @catch_pad
      old_llvm_mod = @llvm_mod
      old_llvm_context = @llvm_context
      old_llvm_typer = @llvm_typer
      old_builder = self.builder
      old_debug_location = @current_debug_location
      old_fun = context.fun
      old_needs_value = @needs_value

      with_cloned_context do
        context.type = self_type
        context.vars = LLVMVars.new
        context.block_context = nil
        context.fun = job.typed_fun.func
        context.fun_type = job.typed_fun.type

        @llvm_mod = fun_module_info.mod
        @llvm_context = @llvm_mod.context
        @llvm_typer = fun_module_info.typer
        @builder = fun_module_info.builder

        @ensure_exception_handlers = nil
        @rescue_block = nil
        @catch_pad = nil
        @needs_value = true

        if @debug.variables?
          context.fun_debug_params.clear
          if context.fun
            context.add_fun_debug_param(get_debug_type(target_def.type))
            args.each do |arg|
              context.add_fun_debug_param(get_debug_type(arg.type))
            end
          end
        end

        emit_def_debug_metadata target_def unless @debug.none?
        set_current_debug_location target_def if @debug.line_numbers?

        {% if LibLLVM::IS_LT_150 %}
          context.fun.add_attribute LLVM::Attribute::UWTable
        {% else %}
          uw_table_kind = @program.codegen_target.aarch64? ? LLVM::UWTableKind::Sync : LLVM::UWTableKind::Async
          context.fun.add_attribute_at(LLVM::AttributeIndex::FunctionIndex, enum_attribute(:uw_table, uw_table_kind.to_u64))
        {% end %}

        if @frame_pointers.always?
          context.fun.add_attribute_at(LLVM::AttributeIndex::FunctionIndex, string_attribute("frame-pointer", "all"))
        elsif @program.codegen_target.macos? || @program.codegen_target.solaris?
          context.fun.add_attribute_at(LLVM::AttributeIndex::FunctionIndex, string_attribute("frame-pointer", "all"))
        elsif @frame_pointers.non_leaf?
          context.fun.add_attribute_at(LLVM::AttributeIndex::FunctionIndex, string_attribute("frame-pointer", "non-leaf"))
        end

        if location = target_def.location.try(&.expanded_location)
          context.fun.add_attribute_at(LLVM::AttributeIndex::FunctionIndex, string_attribute("crystal-def", "#{location} #{target_def.name}"))
        else
          context.fun.add_attribute_at(LLVM::AttributeIndex::FunctionIndex, string_attribute("crystal-def", mangled_name))
        end

        new_entry_block
        context.reset_closure

        if self_type.passed_as_self?
          context.vars["self"] = LLVMVar.new(context.fun.params.first, self_type, true)
        end

        set_current_debug_location target_def if @debug.line_numbers?
        alloca_vars target_def.vars, target_def, args, context.closure_parent_context

        create_local_copy_of_fun_args(target_def, self_type, args, false, false)

        if @debug.variables? && !target_def.naked?
          in_alloca_block do
            location = target_def.location
            context.vars.each do |name, var|
              next if var.debug_variable_created

              if name == "self"
                declare_debug_for_function_argument(name, var.type, 1, var.pointer, location)
              elsif args.none? { |arg| arg.name == name }
                declare_variable(name, var.type, var.pointer, location, alloca_block)
              end
            end
          end
        end

        context.return_type = target_def.type?
        context.return_phi = nil

        body = target_def.body
        if body.is_a?(Primitive)
          primitive_params = context.fun.params.to_a
          if args.first.type.is_a?(PrimitiveType)
            primitive_params[0] = load(llvm_type(args.first.type), primitive_params[0])
          end
          codegen_primitive(nil, body, target_def, primitive_params)
        else
          accept target_def.body
        end

        set_epilogue_debug_location target_def.body if @debug.line_numbers?
        codegen_return target_def.body.type?, target_def

        br_from_alloca_to_entry
      end

      @last = llvm_nil
      @llvm_mod = old_llvm_mod
      @llvm_context = old_llvm_context
      @llvm_typer = old_llvm_typer
      @builder = old_builder
      position_at_end old_position

      @ensure_exception_handlers = old_ensure_exception_handlers
      @rescue_block = old_rescue_block
      @catch_pad = old_catch_pad
      @entry_block = old_entry_block
      @alloca_block = old_alloca_block
      @needs_value = old_needs_value

      if @debug.line_numbers?
        if old_debug_location
          new_fun = context.fun
          context.fun = old_fun
          set_current_debug_location(old_debug_location)
          context.fun = new_fun
        else
          clear_current_debug_location
        end
      end
    end
  {% end %}
end

class Crystal::Compiler::CompilationUnit
  def compile(isolate_context = false)
    WavelliteEmbeddedCompiler.check_cancel!
    previous_def(isolate_context)
    WavelliteEmbeddedCompiler.record_unit_compiled!(@reused_previous_compilation)
  end
end

class Crystal::MacroInterpreter
  def interpret_system(node)
    cmd = node.args.map do |arg|
      arg.accept self
      @last.to_macro_id
    end.join(" ")

    trimmed_cmd = cmd.strip
    if trimmed_cmd == "uname -m"
      @last = MacroId.new("wasm32\n")
      return @last
    elsif trimmed_cmd == "uname -s" || trimmed_cmd == "uname"
      @last = MacroId.new("Emscripten\n")
      return @last
    end

    if cmd.includes?("pkg-config")
      if cmd.includes?("bdw-gc") && cmd.includes?("--modversion")
        @last = MacroId.new("8.2.8\n")
        return @last
      elsif cmd.includes?("hash pkg-config")
        @last = MacroId.new("false")
        return @last
      end
    end

    node.raise "error executing macro command `#{cmd}`: external shell commands are disabled inside Wavellite's browser WebAssembly sandbox"
  end
end

class Fiber
  def self.unsafe_each(&)
    ptr = pointerof(@@fibers).as(Pointer(Void*)).value
    return if ptr.null?
    previous_def { |f| yield f }
  end
end

{% if flag?(:emscripten) %}
  # The single-threaded compiler host never switches cooperative fibers; override
  # the two wasm fiber hooks so `asyncify.*` imports are eliminated by `--gc-sections`
  # without running an expensive whole-program Asyncify pass over LLVM 24 archives.
  fun __crystal_wasm_fiber_swap(old_ctx : Fiber::Context*, new_ctx : Fiber::Context*) : Void
  end

  fun __crystal_wasm_fiber_trampoline(proc_ptr : Void*) : Int32
    proc_ptr.as(Proc(Int32)*).value.call
  end
{% end %}

class Thread
  def self.unsafe_each(&)
    ptr = pointerof(@@threads).as(Pointer(Void*)).value
    return if ptr.null?
    previous_def { |t| yield t }
  end
end

{% if !flag?(:gc_none) && !flag?(:interpreted) %}
  module GC
    @@wavellite_compiler_gc_initialized : Bool = false

    def self.init : Nil
      return if @@wavellite_compiler_gc_initialized
      @@wavellite_compiler_gc_initialized = true
      previous_def
    end
  end
{% end %}

lib LibCrystalCompilerMain
  @[Raises]
  fun __crystal_main(argc : Int32, argv : UInt8**) : Void
end

lib LibWavelliteExt
  fun wavellite_lld_link(argc : LibC::Int, argv : LibC::Char**, diag_buf : LibC::Char*, diag_cap : LibC::Int) : LibC::Int
  fun wavellite_stdlib_vfs_data(out_len : LibC::SizeT*) : UInt8*
  fun wavellite_stdlib_vfs_sha256 : LibC::Char*

  fun wavellite_ipc_push_progress(stage_idx : LibC::Int, total_stages : LibC::Int, stage_name : LibC::Char*, elapsed_ms : Float64, heap_mb : Float64) : Void
  fun wavellite_ipc_push_diag(diag_json : LibC::Char*) : Void
  fun wavellite_ipc_is_cancelled : LibC::Int
end

module WavelliteEmbeddedCompiler
  VERSION_BANNER = "Crystal #{Crystal::Config.version} • LLVM #{LLVM.version} • In-Browser WebAssembly"
  EXIT_CANCELLED = 130

  DSO_PRELUDE_CODE = <<-CRYSTAL
    {% if !flag?(:gc_none) %}
      module GC
        @@__wavellite_dso_start : Void* = Pointer(Void).null
        @@__wavellite_dso_end : Void* = Pointer(Void).null

        # :nodoc:
        def self.__wavellite_set_dso_range(s : Void*, e : Void*) : Nil
          @@__wavellite_dso_start = s
          @@__wavellite_dso_end = e
        end

        def self.init : Nil
          previous_def
          if !@@__wavellite_dso_start.null? && @@__wavellite_dso_end > @@__wavellite_dso_start
            LibGC.add_roots(@@__wavellite_dso_start, @@__wavellite_dso_end)
          end
        end
      end
    {% end %}

    fun __wavellite_user_entry(dso_start : Void*, dso_end : Void*, argc : Int32, argv : UInt8**) : Int32
      {% if !flag?(:gc_none) %}
        GC.__wavellite_set_dso_range(dso_start, dso_end)
      {% end %}
      Crystal.main(argc, argv)
    end
  CRYSTAL

  class BuildCancelledError < Exception
  end

  @@wasm_runtime_initialized : Bool = false
  @@default_cache_dir : String = "/cache"
  @@stdlib_src_dir : String? = nil
  @@dso_prelude_path : String? = nil

  @@build_start_instant : Time::Instant = Time.instant
  @@last_sub_emit_ms : Float64 = 0.0
  @@active_stage_idx : Int32 = 1
  @@active_total_stages : Int32 = 14
  @@active_stage_name : String = ""
  @@files_resolved : Int32 = 0
  @@semantic_calls : Int64 = 0_i64
  @@codegen_funs : Int32 = 0
  @@cached_units : Int32 = 0
  @@compiled_units : Int32 = 0

  def self.ensure_wasm_runtime! : Nil
    return if @@wasm_runtime_initialized
    {% unless flag?(:gc_none) || flag?(:interpreted) %}
      GC.init
    {% end %}
    Crystal.init_runtime
    dummy = "wavellite_compiler".to_unsafe
    argv = pointerof(dummy)
    LibCrystalCompilerMain.__crystal_main(1, argv)
    LLVM.init_webassembly
    @@wasm_runtime_initialized = true
  end

  def self.reset_telemetry! : Nil
    @@build_start_instant = Time.instant
    @@last_sub_emit_ms = 0.0
    @@active_stage_idx = 1
    @@active_total_stages = 14
    @@active_stage_name = ""
    @@files_resolved = 0
    @@semantic_calls = 0_i64
    @@codegen_funs = 0
    @@cached_units = 0
    @@compiled_units = 0
  end

  def self.on_stage_enter(idx : Int32, total : Int32, name : String) : Nil
    @@active_stage_idx = idx
    @@active_total_stages = total
    @@active_stage_name = name
  end

  @[AlwaysInline]
  def self.check_cancel! : Nil
    if LibWavelliteExt.wavellite_ipc_is_cancelled != 0
      raise BuildCancelledError.new("Compilation cancelled by user")
    end
  end

  def self.inc_files_resolved!(delta : Int32 = 1) : Int32
    @@files_resolved &+= delta
    @@files_resolved
  end

  @[AlwaysInline]
  def self.tick_semantic_call! : Bool
    @@semantic_calls &+= 1
    (@@semantic_calls & 0xFFF_i64) == 0_i64
  end

  def self.semantic_calls : Int64
    @@semantic_calls
  end

  @[AlwaysInline]
  def self.tick_codegen_fun! : Bool
    @@codegen_funs &+= 1
    (@@codegen_funs & 0x1FF) == 0
  end

  def self.codegen_funs : Int32
    @@codegen_funs
  end

  def self.record_unit_compiled!(reused_cache : Bool) : Nil
    if reused_cache
      @@cached_units &+= 1
    else
      @@compiled_units &+= 1
    end
  end

  def self.cached_units : Int32
    @@cached_units
  end

  def self.emit_subprogress(detail : String, sub_cur : Int32 = 0, sub_tot : Int32 = 0, force : Bool = false) : Nil
    now_ms = (Time.instant - @@build_start_instant).total_milliseconds
    return if !force && (now_ms - @@last_sub_emit_ms) < 60.0
    @@last_sub_emit_ms = now_ms
    return if @@active_stage_name.empty?
    heap_mb = GC.stats.heap_size / 1024.0 / 1024.0
    encoded = "#{@@active_stage_name}|sub=#{sub_cur}/#{sub_tot}|cached=#{@@cached_units}|detail=#{detail}"
    LibWavelliteExt.wavellite_ipc_push_progress(@@active_stage_idx, @@active_total_stages, encoded.to_unsafe, -1.0, heap_mb)
  end

  struct BuildRequest
    include JSON::Serializable

    property entry : String
    property output : String = "/work/user_program.wasm"
    property cache_dir : String? = nil
    property working_dir : String? = nil
    property crystal_paths : Array(String) = [] of String
    property flags : Array(String) = [] of String
    property link_flags : String? = nil
    property release : Bool = false
    property single_module : Bool = false
    property no_codegen : Bool = false
    property web_link_kit_dir : String = "/web_link_kit"
  end

  def self.ensure_vfs!(cache_dir : String? = nil) : Nil
    resolved_cache = cache_dir.presence || @@default_cache_dir
    @@default_cache_dir = resolved_cache
    FileUtils.mkdir_p(resolved_cache)

    tmp_sub = File.join(resolved_cache, "tmp")
    FileUtils.mkdir_p(tmp_sub)
    ENV["TMPDIR"] = tmp_sub
    ENV["TMP"] = tmp_sub

    prelude_file = File.join(resolved_cache, "wavellite_dso_prelude.cr")
    unless File.exists?(prelude_file)
      File.write(prelude_file, DSO_PRELUDE_CODE)
    end
    @@dso_prelude_path = prelude_file

    if (existing = @@stdlib_src_dir) && Dir.exists?(existing)
      return
    end

    len = LibC::SizeT.new(0)
    data_ptr = LibWavelliteExt.wavellite_stdlib_vfs_data(pointerof(len))
    sha_ptr = LibWavelliteExt.wavellite_stdlib_vfs_sha256
    if !data_ptr.null? && len > 0
      sha_str = sha_ptr.null? ? "embedded" : String.new(sha_ptr)
      Crystal::VirtualFS.register_embedded_stdlib(Slice.new(data_ptr, len.to_i), sha_str)
      @@stdlib_src_dir = Crystal::VirtualFS.ensure_stdlib_dir(resolved_cache)
    end
  end

  def self.invoke_lld(args : Array(String)) : Tuple(Int32, String)
    c_ptrs = Pointer(LibC::Char*).malloc(args.size)
    args.each_with_index do |s, idx|
      c_ptrs[idx] = s.to_unsafe
    end
    diag_buf = Bytes.new(65536)
    rc = LibWavelliteExt.wavellite_lld_link(
      args.size.to_i32,
      c_ptrs,
      diag_buf.to_unsafe.as(LibC::Char*),
      diag_buf.size.to_i32
    )
    msg_len = diag_buf.index(0_u8) || diag_buf.size
    msg = msg_len > 0 ? String.new(diag_buf[0, msg_len]).strip : ""
    {rc.to_i32, msg}
  end

  private def self.emit_diagnostic(payload : String) : Nil
    LibWavelliteExt.wavellite_ipc_push_diag(payload.to_unsafe)
  end

  private def self.emit_code_error(err : Crystal::CodeError, severity : String = "error") : Nil
    err.color = false
    err.error_trace = false
    concise_str = err.to_s

    err.error_trace = true
    frames_json = err.to_json
    all_frames = JSON.parse(frames_json).as_a? || [] of JSON::Any
    primary = all_frames.last? || all_frames.first?

    file_str = primary.try(&.["file"]?.try(&.as_s?)) || err.true_filename
    line_num = primary.try(&.["line"]?.try(&.as_i?)) || 1
    col_num = primary.try(&.["column"]?.try(&.as_i?)) || 1
    span_sz = primary.try(&.["size"]?.try(&.as_i?)) || 0
    msg_str = primary.try(&.["message"]?.try(&.as_s?)) || err.message || "Compilation error"

    tail_frames = all_frames.size > 10 ? all_frames[-10..] : all_frames
    formatted_str = String.build do |sio|
      sio << concise_str.byte_slice(0, Math.min(concise_str.bytesize, 8192))
      if tail_frames.size > 1
        sio << "\n\n--- Call Trace (innermost #{tail_frames.size} of #{all_frames.size} frames) ---"
        tail_frames.each do |fr|
          ff = fr["file"]?.try(&.as_s?) || "?"
          fl = fr["line"]?.try(&.as_i?) || 0
          fm = (fr["message"]?.try(&.as_s?) || "").lines.first? || ""
          sio << "\n  in " << ff << ':' << fl
          sio << " — " << fm[0, Math.min(fm.size, 220)] unless fm.empty?
        end
      end
    end

    json_str = JSON.build do |jb|
      jb.object do
        jb.field "severity", severity
        jb.field "file", file_str
        jb.field "line", line_num
        jb.field "column", col_num
        jb.field "size", span_sz
        jb.field "message", msg_str[0, Math.min(msg_str.size, 600)]
        jb.field "formatted", formatted_str
        jb.field "frames" do
          jb.raw(tail_frames.to_json)
        end
      end
    end
    emit_diagnostic(json_str)
  end

  private def self.emit_plain_error(message : String, file : String = "", line : Int32 = 0, severity : String = "error") : Nil
    json_str = JSON.build do |jb|
      jb.object do
        jb.field "severity", severity
        jb.field "file", file
        jb.field "line", line
        jb.field "column", 1
        jb.field "size", 0
        jb.field "message", message
        jb.field "formatted", message
        jb.field "frames" do
          jb.array { }
        end
      end
    end
    emit_diagnostic(json_str)
  end

  private def self.link_side_module(
    object_names : Array(String),
    output_filename : String,
    req : BuildRequest,
  ) : Nil
    FileUtils.mkdir_p(File.dirname(output_filename))

    kit_dir = req.web_link_kit_dir
    unless File.exists?(File.join(kit_dir, "libgc.a"))
      if File.exists?("/web_link_kit/nothreads/libgc.a")
        kit_dir = "/web_link_kit/nothreads"
      elsif File.exists?("/web_link_kit/libgc.a")
        kit_dir = "/web_link_kit"
      else
        raise Crystal::CompilerError.new("WebAssembly runtime link kit (libgc.a) not found in #{req.web_link_kit_dir}", :FAILURE)
      end
    end

    lld_argv = [
      "wasm-ld",
      "-o", output_filename,
      "-Bdynamic",
      "--Bsymbolic",
      "--gc-sections",
      "--export=__wasm_call_ctors",
      "--export-if-defined=__wasm_apply_data_relocs",
      "--export=__wavellite_user_entry",
      "--export-if-defined=main",
      "--export-if-defined=__main_argc_argv",
      "--export-if-defined=fflush",
      "--export-if-defined=__start_em_asm",
      "--export-if-defined=__stop_em_asm",
      "--export-if-defined=__start_em_lib_deps",
      "--export-if-defined=__stop_em_lib_deps",
      "--export-if-defined=__start_em_js",
      "--export-if-defined=__stop_em_js",
      "--unresolved-symbols=import-dynamic",
      "-shared",
      "--no-export-dynamic",
      "--stack-first",
    ]
    lld_argv << "--strip-debug" if req.release
    lld_argv.concat(object_names)

    ["libgc.a", "libpcre2-8.a", "libz.a"].each do |ar_name|
      ar_path = File.join(kit_dir, ar_name)
      lld_argv << ar_path if File.exists?(ar_path)
    end

    if lf = req.link_flags.presence
      lld_argv.concat(Process.parse_arguments(lf))
    end

    lld_argv.concat([
      "-mllvm", "-combiner-global-alias-analysis=false",
      "-mllvm", "-wasm-enable-sjlj",
      "-mllvm", "-wasm-use-legacy-eh",
      "-mllvm", "-disable-lsr",
      "-mllvm", "-exception-model=wasm",
    ])

    rc, diag = invoke_lld(lld_argv)
    unless rc == 0
      raise Crystal::CompilerError.new("In-browser wasm-ld failed (exit #{rc}):\n#{diag}", :FAILURE)
    end
  end

  def self.execute_build(req_json : String) : Int32
    req = BuildRequest.from_json(req_json)
    reset_telemetry!
    check_cancel!
    ensure_vfs!(req.cache_dir)

    prev_cpath = ENV["CRYSTAL_PATH"]?
    prev_ccache = ENV["CRYSTAL_CACHE_DIR"]?
    prev_cwd = Dir.current

    begin
      if wd = req.working_dir.presence
        Dir.cd(wd) if Dir.exists?(wd)
      end

      unit_cache = File.join(req.cache_dir.presence || @@default_cache_dir, "crystal_units")
      FileUtils.mkdir_p(unit_cache)
      ENV["CRYSTAL_CACHE_DIR"] = unit_cache
      {% if Crystal::CacheDir.class.has_method?(:instance=) %}
        Crystal::CacheDir.instance = Crystal::CacheDir.new(unit_cache)
      {% else %}
        Crystal::CacheDir.instance.reset_for_lapis! if Crystal::CacheDir.instance.responds_to?(:reset_for_lapis!)
      {% end %}

      cpaths = req.crystal_paths.dup
      cpaths << Dir.current unless cpaths.includes?(Dir.current)
      cpaths << "src" if Dir.exists?("src") && !cpaths.includes?("src")
      cpaths << "lib" if Dir.exists?("lib") && !cpaths.includes?("lib")
      if vfs_src = @@stdlib_src_dir
        cpaths << vfs_src unless cpaths.includes?(vfs_src)
      end
      ENV["CRYSTAL_PATH"] = cpaths.join(Process::PATH_DELIMITER)

      entry_abs = File.expand_path(req.entry)
      unless File.file?(entry_abs)
        emit_plain_error("Entry file not found: #{entry_abs}", req.entry, 1)
        return 1
      end

      compiler = Crystal::Compiler.new
      compiler.color = false
      compiler.show_error_trace = true
      compiler.cleanup = false
      compiler.n_threads = 1
      compiler.no_codegen = req.no_codegen

      default_flags = ["wasm_side_module", "without_iconv", "without_openssl"]
      merged_flags = req.flags.dup
      default_flags.each { |df| merged_flags << df unless merged_flags.includes?(df) }
      compiler.flags.concat(merged_flags)

      compiler.link_flags = req.link_flags
      compiler.mattr = "+mutable-globals,+bulk-memory,+sign-ext,+nontrapping-fptoint"
      compiler.debug = Crystal::Debug::None
      compiler.codegen_target = Crystal::Codegen::Target.new("wasm32-unknown-emscripten")

      if req.release
        compiler.release!
      elsif req.single_module
        compiler.single_module = true
      end

      out_io = IO::Memory.new
      err_io = IO::Memory.new
      compiler.stdout = out_io
      compiler.stderr = err_io

      compiler.progress_tracker.on_stage = ->(idx : Int32, total : Int32, name : String, elapsed_ms : Float64, heap_mb : Float64) {
        LibWavelliteExt.wavellite_ipc_push_progress(idx, total, name.to_unsafe, elapsed_ms, heap_mb)
        nil
      }

      unless req.no_codegen
        final_out = File.expand_path(req.output)
        compiler.custom_linker = ->(prog : Crystal::Program, objs : Array(String), _out_f : String, out_d : String) {
          check_cancel!
          obj_ext = prog.codegen_target.object_extension
          resolved_objs = objs.map do |o|
            cand = (Path.new(o).absolute? || out_d.empty?) ? o : File.join(out_d, o)
            if File.file?(cand)
              cand
            elsif File.file?("#{cand}#{obj_ext}")
              "#{cand}#{obj_ext}"
            else
              cand
            end
          end
          emit_subprogress("linking #{resolved_objs.size} module(s) via wasm-ld", resolved_objs.size, resolved_objs.size, force: true)
          link_side_module(resolved_objs, final_out, req)
          nil
        }
      end

      sources = [] of Crystal::Compiler::Source
      if prelude_p = @@dso_prelude_path
        sources << Crystal::Compiler::Source.new(prelude_p, DSO_PRELUDE_CODE)
      end
      sources << Crystal::Compiler::Source.new(entry_abs, File.read(entry_abs))

      target_out = req.no_codegen ? "" : File.expand_path(req.output)
      compiler.compile(sources, target_out)

      compiler.warnings.infos.each do |warn_msg|
        emit_plain_error(warn_msg, req.entry, 1, "warning")
      end

      0
    rescue ex : BuildCancelledError
      EXIT_CANCELLED
    rescue ex : Crystal::CodeError
      return EXIT_CANCELLED if LibWavelliteExt.wavellite_ipc_is_cancelled != 0
      emit_code_error(ex, "error")
      1
    rescue ex : Crystal::CompilerError
      return EXIT_CANCELLED if LibWavelliteExt.wavellite_ipc_is_cancelled != 0
      emit_plain_error(ex.message || "Compiler error", req.entry, 1)
      1
    rescue ex : Exception
      return EXIT_CANCELLED if LibWavelliteExt.wavellite_ipc_is_cancelled != 0
      emit_plain_error("#{ex.class.name}: #{ex.message}", req.entry, 1)
      1
    ensure
      Dir.cd(prev_cwd) rescue nil
      if prev_cpath
        ENV["CRYSTAL_PATH"] = prev_cpath
      else
        ENV.delete("CRYSTAL_PATH")
      end
      if prev_ccache
        ENV["CRYSTAL_CACHE_DIR"] = prev_ccache
      else
        ENV.delete("CRYSTAL_CACHE_DIR")
      end
      GC.collect rescue nil
    end
  rescue ex : BuildCancelledError
    EXIT_CANCELLED
  rescue ex
    return EXIT_CANCELLED if LibWavelliteExt.wavellite_ipc_is_cancelled != 0
    emit_plain_error("Fatal compiler error: #{ex.message}")
    1
  end

  def self.format_source_to_c_json(source : String) : LibC::Char*
    json_payload = begin
      formatted = Crystal.format(source)
      JSON.build do |jb|
        jb.object do
          jb.field "ok", true
          jb.field "formatted", formatted
        end
      end
    rescue ex : Crystal::SyntaxException
      JSON.build do |jb|
        jb.object do
          jb.field "ok", false
          jb.field "message", ex.message || "Syntax error"
          jb.field "line", ex.line_number
          jb.field "column", ex.column_number
          jb.field "size", ex.size
        end
      end
    rescue ex : Exception
      JSON.build do |jb|
        jb.object do
          jb.field "ok", false
          jb.field "message", ex.message || "Format error"
          jb.field "line", 1
          jb.field "column", 1
          jb.field "size", 0
        end
      end
    end

    bytesize = json_payload.bytesize
    buf = LibC.malloc(bytesize + 1).as(UInt8*)
    return Pointer(LibC::Char).null if buf.null?
    buf.copy_from(json_payload.to_unsafe, bytesize)
    buf[bytesize] = 0_u8
    buf.as(LibC::Char*)
  end
end

fun wavellite_compiler_wasm_init_impl(cache_dir : LibC::Char*) : Int32
  WavelliteEmbeddedCompiler.ensure_wasm_runtime!
  dir_str = cache_dir.null? ? "/cache" : String.new(cache_dir)
  WavelliteEmbeddedCompiler.ensure_vfs!(dir_str)
  0
rescue ex
  STDERR.puts "[WavelliteCompilerWasm] init failed: #{ex.message}"
  1
end

fun wavellite_compiler_wasm_build_impl(payload : LibC::Char*) : Int32
  WavelliteEmbeddedCompiler.ensure_wasm_runtime!
  req_str = payload.null? ? "{}" : String.new(payload)
  WavelliteEmbeddedCompiler.execute_build(req_str)
end

fun wavellite_compiler_wasm_format_impl(source_ptr : LibC::Char*) : LibC::Char*
  WavelliteEmbeddedCompiler.ensure_wasm_runtime!
  src = source_ptr.null? ? "" : String.new(source_ptr)
  WavelliteEmbeddedCompiler.format_source_to_c_json(src)
end

fun wavellite_compiler_version_impl : LibC::Char*
  WavelliteEmbeddedCompiler.ensure_wasm_runtime!
  WavelliteEmbeddedCompiler::VERSION_BANNER.to_unsafe
end
