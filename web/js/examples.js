// =============================================================================
// Curated Categorized Crystal Feature Catalog & Starter Workspaces for Wavellite
// =============================================================================
// Organized across 8 categories covering Crystal's core syntax, static type
// system, OOP & value structs, generics, macros, annotations, ECR templates,
// AST parsing, cooperative fibers & channels, standard library, C ABI interop,
// hybrid virtual networking, and browser shards + interactive xterm.js TUIs.
// =============================================================================

export const EXAMPLE_CATEGORIES = [
  {
    id: 'basics',
    label: 'Basics & Control Flow',
    icon: 'sparkles',
    desc: 'Literals, pattern matching, methods, blocks, procs, splats, and lazy iterators.',
  },
  {
    id: 'oop_types',
    label: 'Type System & OOP',
    icon: 'shield-halved',
    desc: 'Union types, flow typing, nil safety, classes vs structs, modules, enums, and exceptions.',
  },
  {
    id: 'metaprogramming',
    label: 'Generics, Macros & AST',
    icon: 'wand-magic-sparkles',
    desc: 'Multi-file generics, algebraic types, macros, custom annotations, ECR, and Crystal::Parser.',
  },
  {
    id: 'concurrency',
    label: 'Concurrency & Fibers',
    icon: 'bolt',
    desc: 'Cooperative spawn fibers, buffered Channels, select multiplexing, WaitGroup, Mutex, and Atomic.',
  },
  {
    id: 'stdlib',
    label: 'Standard Library & Data',
    icon: 'box',
    desc: 'JSON & YAML Serializable, PCRE2 Regex, CSV, Gzip/Zip VFS, Digests/UUID/URI, Time/Complex, CLI & Spec.',
  },
  {
    id: 'low_level',
    label: 'Low-Level & C ABI',
    icon: 'microchip',
    desc: 'Pointers, Slices/Bytes, StaticArray, binary IO::ByteFormat, C unions, and LibC qsort callbacks.',
  },
  {
    id: 'networking',
    label: 'Networking & Web',
    icon: 'globe',
    desc: 'HTTP::Server, HTTP::Client, HTTP::WebSocket, TCPServer/TCPSocket, and UDPSocket loopback.',
  },
  {
    id: 'tui_shards',
    label: 'TUIs, PTY & Shards',
    icon: 'terminal',
    desc: 'Interactive xterm.js PTY streams, browser shard.yml dependency installer, Opal TUI, and Markdown shards.',
  },
];

export const EXAMPLES = [
  // ===========================================================================
  // 1. BASICS & CONTROL FLOW
  // ===========================================================================
  {
    id: 'tour',
    category: 'basics',
    label: 'Wavellite Tour (Colorize & Pipelines)',
    summary: 'ANSI Colorize terminal styling, immutable records, blocks, and collection sorting.',
    tags: ['colorize', 'record', 'blocks', 'unicode'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "colorize"
Colorize.enabled = true

puts "◆ Welcome to Wavellite!".colorize(:light_green).bold
puts "Crystal #{Crystal::VERSION} running 100% client-side in WebAssembly.\\n".colorize(:light_cyan)

record Mineral, name : String, formula : String, hardness : Float64

minerals = [
  Mineral.new("Wavellite", "Al3(PO4)2(OH,F)3·5H2O", 3.5),
  Mineral.new("Lapis Lazuli", "(Na,Ca)8(AlSiO4)6(S,SO4,Cl)2", 5.5),
  Mineral.new("Citrine", "SiO2", 7.0),
  Mineral.new("Rubellite", "(Na,Ca)(Li,Mg,Al)3(Al,Fe,Mn)6(BO3)3Si6O18(OH)4", 7.5),
]

minerals.sort_by(&.hardness).each do |m|
  bar = ("█" * (m.hardness * 2).to_i).ljust(15)
  puts "  #{m.name.ljust(13).colorize(:light_green)} │ #{bar.colorize(:cyan)} │ Mohs #{"%.1f" % m.hardness}"
end
`,
    },
  },
  {
    id: 'primitives_control',
    category: 'basics',
    label: 'Literals, Pattern Matching & Control Flow',
    summary: 'Typed numeric literals, Tuples, NamedTuples, Ranges, and multi-target case/when dispatch.',
    tags: ['tuples', 'namedtuple', 'case/when', 'ranges'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Typed numeric, binary, hex, char, symbol, Tuple & NamedTuple literals
mask = 0b1011_0100_u8
hex_id = 0xCAFE_u32
coords = {37.7749, -122.4194, :wgs84}
spec = {name: "Wavellite", crystal_system: :orthorhombic, mohs: 3.5}

puts "Mask   : 0b#{mask.to_s(2).rjust(8, '0')} (popcount=#{mask.popcount}) | Hex=0x#{hex_id.to_s(16).upcase}"
puts "Tuple  : lat=#{coords[0]}, lon=#{coords[1]}, datum=#{coords[2]} (#{typeof(coords)})"
puts "Named  : #{spec[:name]} (#{spec[:crystal_system]}, Mohs #{spec[:mohs]})"

# Expressive case/when matching over Types, Ranges, Regexes, and Tuples
samples : Array(Int32 | String | Float64) = [7, 42, 3.14159, "crystal-1.23", "hello"]

samples.each do |item|
  verdict = case item
            when Int32
              (1..10).includes?(item) ? "small integer (#{item})" : "even? #{item.even?} (#{item})"
            when Float64
              "float rounded=#{item.round(2)}"
            when /^crystal-(.+)$/
              "matched release tag: #{$1}"
            else
              "general string (#{item.inspect})"
            end
  puts "  #{item.inspect.ljust(16)} => #{verdict}"
end

# Tuple state-pair pattern matching
{true, false}.each do |cached|
  {true, false}.each do |release|
    mode = case {cached, release}
           when {true, true}   then "warm-release (-O3)"
           when {true, false}  then "warm-incremental"
           when {false, true}  then "cold-release (-O3)"
           else                     "cold-debug"
           end
    puts "  {cached: #{cached}, release: #{release}} -> #{mode}"
  end
end
`,
    },
  },
  {
    id: 'methods_procs_blocks',
    category: 'basics',
    label: 'Methods, Blocks, Procs & Splatting',
    summary: 'Method overloading, external/internal named args, splats, yielding DSLs, and first-class Procs.',
    tags: ['overloading', 'blocks', 'Proc', 'splats'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Type-based & arity-based method overloading
def describe_val(x : Int32) : String
  "Int32(#{x * 2})"
end

def describe_val(x : String, *, repeat times : Int32 = 2) : String
  "String(#{Array.new(times, x).join("-")})"
end

puts describe_val(21)
puts describe_val(" cr ", repeat: 3).squeeze(' ')

# 2. Single & double splatting (*args, **opts)
def format_command(bin : String, *positional : String, **flags) : String
  flag_parts = flags.map { |k, v| "--#{k.to_s.tr("_", "-")}=#{v}" }
  ([bin] + positional.to_a + flag_parts).join(" ")
end

puts format_command("crystal", "build", "main.cr", target: "wasm32", single_module: true)

# 3. Inline zero-overhead yielding blocks & 'with ... yield' DSL context
class HtmlTagBuilder
  getter out = IO::Memory.new

  def tag(name : String, &)
    @out << '<' << name << '>'
    with self yield
    @out << "</" << name << '>'
  end

  def text(str : String)
    @out << str
  end
end

builder = HtmlTagBuilder.new
builder.tag("article") do
  tag("h2") { text("Crystal Blocks") }
  tag("p") { text("Inlined at compile time with zero closure allocation.") }
end
puts "DSL HTML: #{builder.out}"

# 4. First-class Procs (->) and function composition
double = ->(n : Int32) { n * 2 }
square = ->(n : Int32) { n * n }

def compose(f : B -> C, g : A -> B) : (A -> C) forall A, B, C
  ->(x : A) { f.call(g.call(x)) }
end

square_then_double = compose(double, square)
puts "Proc compose: [1, 2, 3, 4, 5] -> #{[1, 2, 3, 4, 5].map(&square_then_double)}"
`,
    },
  },
  {
    id: 'collections_iterators',
    category: 'basics',
    label: 'Collections & Lazy Iterator Pipelines',
    summary: 'Array, Hash, Set, Deque, BitArray, tally/group_by, and allocation-free lazy Iterators.',
    tags: ['Iterator', 'Set', 'Deque', 'BitArray'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "bit_array"

# 1. Lazy infinite Iterator pipeline (computes first 8 palindromic squares > 100 without allocations)
palindromic_squares = (11..)
  .each
  .map { |n| {n, n.to_i64 * n.to_i64} }
  .select { |_, sq| s = sq.to_s; s == s.reverse }
  .first(6)
  .to_a

puts "Lazy Palindromic Squares:"
palindromic_squares.each { |n, sq| puts "  #{n}² = #{sq}" }

# 2. Tally, group_by, and Set algebra
words = %w[crystal wasm llvm crystal shards opal wasm crystal binaryen]
puts "\\nWord Tally : #{words.tally}"
puts "By Length  : #{words.uniq.group_by(&.size)}"

frontend = Set{"codemirror", "xterm", "wasm", "shards"}
compiler = Set{"llvm", "lld", "wasm", "shards"}
puts "Set Shared : #{(frontend & compiler).to_a.sort}"
puts "Set Diff   : #{(frontend ^ compiler).to_a.sort}"

# 3. O(1) ring-buffer Deque & compact BitArray Sieve of Eratosthenes
dq = Deque{"middle"}
dq.unshift("head")
dq.push("tail")
puts "Deque      : #{dq.to_a.join(" <-> ")}"

limit = 50
      sieve = BitArray.new(limit + 1, true)
sieve[0] = sieve[1] = false
(2..Math.sqrt(limit).to_i).each do |p|
  next unless sieve[p]
  (p * p).step(to: limit, by: p) { |mult| sieve[mult] = false }
end
primes = (2..limit).select { |i| sieve[i] }
puts "Primes <=50: #{primes}"
`,
    },
  },
  {
    id: 'unicode_strings_graphemes',
    category: 'basics',
    label: 'Unicode Graphemes, Heredocs & Char::Reader',
    summary: 'UTF-8 grapheme cluster segmentation, zero-alloc Char::Reader decoding, squiggly heredocs, and percent literals.',
    tags: ['Unicode', 'each_grapheme', 'Char::Reader', 'heredoc'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. UTF-8 bytes vs Unicode codepoints vs Grapheme clusters
sample = "e\\u0301 + 👩\\u200d🔬 + Al₃(PO₄)₂"
puts "Sample    : #{sample}"
puts "Bytesize  : #{sample.bytesize} UTF-8 bytes"
puts "Codepoints: #{sample.size} chars"
puts "Graphemes : #{sample.grapheme_size} user-perceived characters"
puts "Clusters  : #{sample.each_grapheme.map(&.to_s).to_a.inspect}"

# 2. Allocation-free UTF-8 traversal via Char::Reader
reader = Char::Reader.new("Crystal•WASM•2026")
non_ascii = [] of Tuple(Int32, Char, Int32)
while reader.has_next?
  ch = reader.current_char
  if !ch.ascii?
    non_ascii << {reader.pos, ch, ch.ord}
  end
  reader.next_char
end
puts "Non-ASCII : #{non_ascii.map { |pos, c, ord| "@#{pos}='#{c}'(U+#{ord.to_s(16, upcase: true)})" }.join(", ")}"

# 3. Indentation-stripping Crystal heredoc (<<-) & percent literals (%w, %i)
keywords = %w[struct enum macro spawn select]
phases = %i[parse semantic codegen link asyncify]

banner = <<-BANNER
  [HEREDOC] Keywords : #{keywords.join(", ")}
  [HEREDOC] Pipeline : #{phases.map(&.to_s.upcase).join(" -> ")}
  BANNER
puts banner
`,
    },
  },

  // ===========================================================================
  // 2. TYPE SYSTEM & OOP
  // ===========================================================================
  {
    id: 'union_nil_safety',
    category: 'oop_types',
    label: 'Union Types, Nil Safety & Flow Typing',
    summary: 'Compile-time union narrowing via if-assignment, is_a?, responds_to?, and nil-safe chaining.',
    tags: ['union types', 'nil safety', 'flow typing', 'typeof'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Crystal eliminates NullPointerExceptions at compile time via Union Types (T | Nil)
alias ConfigValue = Int32 | Float64 | String | Array(String) | Nil

store = {
  "port"    => 8080,
  "ratio"   => 0.985,
  "host"    => "sol.vin",
  "targets" => ["wasm32", "x86_64"],
  "secret"  => nil,
} of String => ConfigValue

puts "Value union type: #{typeof(store["port"]?)}"

["port", "host", "targets", "secret", "missing"].each do |key|
  val = store[key]?

  # Flow-sensitive type narrowing: inside each branch, 'val' has an exact narrowed compile-time type!
  summary = if val.nil?
              "nil (safely handled, compile-time type=#{typeof(val)})"
            elsif val.is_a?(Int32 | Float64)
              "numeric=#{val + 1} (narrowed=#{typeof(val)})"
            elsif val.is_a?(String)
              "upper=#{val.upcase} (narrowed=#{typeof(val)})"
            else
              "list(#{val.size})=#{val.join(",")} (narrowed=#{typeof(val)})"
            end

  puts "  #{key.ljust(8)} -> #{summary}"
end

# Duck-typed compile-time responds_to? narrowing & nil-safe .try chaining
def extract_length(obj) : Int32
  if obj.responds_to?(:size)
    obj.size
  else
    -1
  end
end

puts "\\nresponds_to?(:size) -> String=#{extract_length("wavellite")}, Int32=#{extract_length(42)}"
puts "Nil-safe .try chain -> #{store["host"]?.as?(String).try(&.upcase.reverse)}"
`,
    },
  },
  {
    id: 'classes_structs_inheritance',
    category: 'oop_types',
    label: 'Classes, Value Structs & Operator Overloading',
    summary: 'Abstract classes, virtual dispatch, stack-allocated value structs, and Comparable operators.',
    tags: ['abstract class', 'struct', 'Comparable', 'operators'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Immutable stack-allocated value struct with Comparable & operator overloading
struct Money
  include Comparable(Money)

  getter cents : Int64
  getter currency : String

  def initialize(@cents : Int64, @currency : String = "USD")
  end

  def +(other : Money) : Money
    raise ArgumentError.new("Currency mismatch") unless @currency == other.currency
    Money.new(@cents + other.cents, @currency)
  end

  def *(factor : Int32) : Money
    Money.new(@cents * factor, @currency)
  end

  def <=>(other : Money) : Int32
    @cents <=> other.cents
  end

  def to_s(io : IO) : Nil
    sign = @cents < 0 ? "-" : ""
    abs = @cents.abs
    io << sign << @currency << ' ' << (abs // 100) << '.' << (abs % 100).to_s.rjust(2, '0')
  end
end

a = Money.new(12_50)
b = Money.new(7_75)
puts "Value Structs: #{a} + #{b} * 2 = #{a + b * 2} (a > b? #{a > b})"

# 2. Reference class hierarchy with abstract methods & polymorphic virtual dispatch
abstract class Shape
  getter label : String

  def initialize(@label : String)
  end

  abstract def area : Float64
  abstract def perimeter : Float64

  def describe : String
    "#{@label.ljust(12)} | area=#{area.round(3).to_s.ljust(7)} | perim=#{perimeter.round(3)}"
  end
end

class Circle < Shape
  def initialize(@radius : Float64)
    super("Circle(r=#{@radius})")
  end

  def area : Float64
    Math::PI * @radius * @radius
  end

  def perimeter : Float64
    2.0 * Math::PI * @radius
  end
end

class Rectangle < Shape
  def initialize(@w : Float64, @h : Float64)
    super("Rect(#{@w}x#{@h})")
  end

  def area : Float64
    @w * @h
  end

  def perimeter : Float64
    2.0 * (@w + @h)
  end
end

# Array(Shape) dispatches polymorphically across all Shape subclasses
shapes : Array(Shape) = [Circle.new(3.0), Rectangle.new(4.0, 5.5)]
shapes.each { |s| puts "  #{s.describe}" }
`,
    },
  },
  {
    id: 'modules_enums_aliases',
    category: 'oop_types',
    label: 'Modules, @[Flags] Enums & Recursive Aliases',
    summary: 'Mixins (include/extend), bitwise @[Flags] enums, exhaustive case/in, and recursive AST types.',
    tags: ['module', '@[Flags] enum', 'exhaustive in', 'recursive alias'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Bitwise @[Flags] enum & compiler-checked exhaustive 'case ... in'
@[Flags]
enum SandboxCap : UInt8
  VfsRead
  VfsWrite
  VirtualPty
  LoopbackNet
  BrowserHttp
end

enum BuildProfile
  Debug
  Release
  SizeOpt
end

caps = SandboxCap::VfsRead | SandboxCap::VirtualPty | SandboxCap::LoopbackNet
puts "Active Caps : #{caps} (raw=0x#{caps.value.to_s(16)}, net?=#{caps.loopback_net?}, write?=#{caps.vfs_write?})"

# Exhaustive 'case ... in' fails to compile if any enum member is omitted!
BuildProfile.each do |prof|
  flag = case prof
         in .debug?    then "-O0 (fast compile)"
         in .release?  then "-O3 (max throughput)"
         in .size_opt? then "-Oz (compact wasm)"
         end
  puts "  #{prof.to_s.ljust(8)} => #{flag}"
end

# 2. Mixin modules (include + ClassMethods via included hook)
module Auditable
  macro included
    class_getter audit_count : Int32 = 0
  end

  def record_audit!(action : String) : String
    @@audit_count += 1
    "[Audit ##{@@audit_count}] #{self.class.name}: #{action}"
  end
end

class ArtifactJob
  include Auditable
end

job = ArtifactJob.new
puts "\\n#{job.record_audit!("compiled side module")}"
puts job.record_audit!("applied binaryen asyncify")

# 3. Recursive type alias for an arithmetic expression tree
alias Expr = Int32 | Tuple(Symbol, Array(Expr))

def eval_expr(e : Expr) : Int32
  case e
  in Int32
    e
  in Tuple(Symbol, Array(Expr))
    op, args = e
    vals = args.map { |sub| eval_expr(sub) }
    case op
    when :add then vals.sum
    when :mul then vals.product
    else           raise "Unknown op: #{op}"
    end
  end
end

tree : Expr = {:mul, [7, {:add, [3, 3] of Expr}] of Expr}
puts "Recursive Alias Eval: 7 * (3 + 3) = #{eval_expr(tree)}"
`,
    },
  },
  {
    id: 'exceptions_wasm_eh',
    category: 'oop_types',
    label: 'Exception Hierarchies (raise / rescue / ensure)',
    summary: 'Typed exception hierarchies, cause chaining, and deterministic ensure cleanup on Wasm EH.',
    tags: ['exceptions', 'raise/rescue', 'ensure', 'wasm-eh'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `class MineralError < Exception; end

class ParseFormulaError < MineralError
  getter formula : String

  def initialize(@formula : String, message : String, cause : Exception? = nil)
    super("Formula '#{@formula}': #{message}", cause)
  end
end

class OutOfRangeMohsError < MineralError
end

def validate_specimen(name : String, formula : String, mohs : Float64) : String
  log = [] of String
  begin
    log << "open(#{name})"
    if formula.empty? || !formula[0].ascii_uppercase?
      raise ParseFormulaError.new(formula, "must begin with an uppercase element symbol")
    end
    unless (1.0..10.0).includes?(mohs)
      raise OutOfRangeMohsError.new("Mohs hardness #{mohs} outside 1.0..10.0")
    end
    "OK(#{name}: #{formula}, Mohs #{mohs})"
  rescue ex : ParseFormulaError
    "PARSE_ERR[#{ex.formula}]: #{ex.message}"
  rescue ex : OutOfRangeMohsError
    "RANGE_ERR: #{ex.message}"
  else
    log << "validated"
    "VALID(#{name}: #{formula}, Mohs #{mohs})"
  ensure
    log << "cleanup(#{name})"
    puts "  trace=#{log.join(" -> ")}"
  end
end

puts "1) #{validate_specimen("Wavellite", "Al3(PO4)2(OH,F)3", 3.5)}"
puts "2) #{validate_specimen("InvalidFormula", "2SiO2", 5.0)}"
puts "3) #{validate_specimen("Unobtainium", "Uo3", 14.5)}"
`,
    },
  },
  {
    id: 'delegation_visibility_hooks',
    category: 'oop_types',
    label: 'Delegation, def_equals_and_hash & previous_def',
    summary: 'Forwards methods with delegate, synthesizes value equality/cloning, and wraps methods in-place via previous_def.',
    tags: ['delegate', 'def_equals_and_hash', 'previous_def', 'def_clone'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Synthesized Structural Equality, Hashing & Deep Cloning
class EndpointConfig
  property host : String
  property port : Int32
  property tags : Array(String)

  def initialize(@host : String, @port : Int32, @tags : Array(String) = [] of String)
  end

  def_equals_and_hash @host, @port, @tags
  def_clone
end

ep1 = EndpointConfig.new("127.0.0.1", 8080, ["wasm", "http"])
ep2 = ep1.clone
ep2.tags << "mutated-copy"
puts "Clone isolated? ep1.tags=#{ep1.tags} vs ep2.tags=#{ep2.tags} (equal?=#{ep1 == ep2})"
puts "Structural == ? #{ep1 == EndpointConfig.new("127.0.0.1", 8080, ["wasm", "http"])}"

# 2. Zero-boilerplate composition via 'delegate' + 'protected' visibility
class PacketQueue
  @frames = [] of String

  delegate size, empty?, first?, to: @frames

  def enqueue(payload : String) : self
    @frames << normalize(payload)
    self
  end

  protected def drain_into(other : PacketQueue) : Int32
    moved = @frames.size
    other.ingest_raw(@frames)
    @frames.clear
    moved
  end

  protected def ingest_raw(items : Array(String)) : Nil
    @frames.concat(items)
  end

  private def normalize(s : String) : String
    s.strip.upcase
  end
end

# 3. Reopening a method in-place with Crystal's 'previous_def'
class PacketQueue
  getter enqueued_total : Int32 = 0

  def enqueue(payload : String) : self
    @enqueued_total += 1
    previous_def("[##{@enqueued_total}] #{payload}")
  end

  def transfer_to(peer : PacketQueue) : Int32
    drain_into(peer)
  end
end

src = PacketQueue.new.enqueue("syn").enqueue("ack")
dst = PacketQueue.new
moved = src.transfer_to(dst)
puts "Transferred #{moved} frames -> src.empty?=#{src.empty?}, dst.size=#{dst.size}, dst.first=#{dst.first?}"
`,
    },
  },

  // ===========================================================================
  // 3. GENERICS, MACROS & AST METAPROGRAMMING
  // ===========================================================================
  {
    id: 'multifile',
    category: 'metaprogramming',
    label: 'Multi-File Project (Generic Vec3(T))',
    summary: 'Multi-file workspace requiring a generic 3D vector struct parameterized over numeric types.',
    tags: ['multi-file', 'generics', 'struct', 'operators'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "./vec3"

a = Vec3(Float64).new(1.0, 2.0, 3.0)
b = Vec3(Float64).new(4.0, -1.5, 2.5)

puts "a       = #{a}"
puts "b       = #{b}"
puts "a + b   = #{a + b}"
puts "a · b   = #{a.dot(b)}"
puts "a × b   = #{a.cross(b)}"
puts "|a + b| = #{(a + b).length.round(4)}"
`,
      'vec3.cr': `struct Vec3(T)
  getter x : T, y : T, z : T

  def initialize(@x : T, @y : T, @z : T)
  end

  def +(other : Vec3(T)) : Vec3(T)
    Vec3(T).new(@x + other.x, @y + other.y, @z + other.z)
  end

  def dot(other : Vec3(T)) : T
    @x * other.x + @y * other.y + @z * other.z
  end

  def cross(other : Vec3(T)) : Vec3(T)
    Vec3(T).new(
      @y * other.z - @z * other.y,
      @z * other.x - @x * other.z,
      @x * other.y - @y * other.x
    )
  end

  def length : Float64
    Math.sqrt((@x * @x + @y * @y + @z * @z).to_f64)
  end

  def to_s(io : IO) : Nil
    io << '(' << @x << ", " << @y << ", " << @z << ')'
  end
end
`,
    },
  },
  {
    id: 'generics_advanced',
    category: 'metaprogramming',
    label: 'Algebraic Result(T, E) & Generic LRU(K, V)',
    summary: 'Generic Result(T, E) monadic chaining (forall U) and an Enumerable(T) bounded LRU cache.',
    tags: ['generics', 'Enumerable', 'forall', 'Result(T,E)'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Zero-allocation generic Result(T, E) struct with free type parameter 'forall U'
struct Result(T, E)
  private getter value : T | E
  getter? ok : Bool

  private def initialize(@value : T | E, @ok : Bool)
  end

  def self.ok(val : T) : self
    new(val, true)
  end

  def self.err(err : E) : self
    new(err, false)
  end

  def map(& : T -> U) : Result(U, E) forall U
    if @ok
      Result(U, E).ok(yield @value.as(T))
    else
      Result(U, E).err(@value.as(E))
    end
  end

  def unwrap_or(fallback : T) : T
    @ok ? @value.as(T) : fallback
  end

  def to_s(io : IO) : Nil
    io << (@ok ? "Ok(#{@value})" : "Err(#{@value})")
  end
end

def parse_port(raw : String) : Result(Int32, String)
  if (n = raw.to_i?) && (1..65535).includes?(n)
    Result(Int32, String).ok(n)
  else
    Result(Int32, String).err("invalid port '#{raw}'")
  end
end

puts "Valid   : #{parse_port("8080").map { |p| "http://127.0.0.1:#{p}" }}"
puts "Invalid : #{parse_port("99999").map { |p| "http://127.0.0.1:#{p}" }}"

# 2. Generic LRUCache(K, V) mixing in Crystal's Enumerable({K, V})
class LRUCache(K, V)
  include Enumerable({K, V})

  def initialize(@capacity : Int32)
    @map = Hash(K, V).new
  end

  def []=(key : K, val : V) : V
    @map.delete(key)
    @map[key] = val
    @map.shift if @map.size > @capacity
    val
  end

  def []?(key : K) : V?
    if val = @map.delete(key)
      @map[key] = val
    end
  end

  def [](key : K) : V
    self[key]? || raise KeyError.new("Missing key: #{key}")
  end

  def each(& : {K, V} ->) : Nil
    @map.each { |k, v| yield({k, v}) }
  end
end

lru = LRUCache(String, Int32).new(3)
lru["a"] = 1; lru["b"] = 2; lru["c"] = 3
lru["a"] # Touch 'a' so 'b' becomes least-recently-used
lru["d"] = 4
puts "LRU(3)  : #{lru.to_a}"
`,
    },
  },
  {
    id: 'macros',
    category: 'metaprogramming',
    label: 'Compile-Time Macro State Machine (DSL)',
    summary: 'Generates strongly-typed enum states and transition methods at compile time via macros.',
    tags: ['macros', 'codegen', 'DSL', 'enum'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `macro define_fsm(name, transitions)
  class {{name.id}}
    {% states = [] of MacroId %}
    {% for pair in transitions %}
      {% states << pair[0].id unless states.includes?(pair[0].id) %}
      {% states << pair[2].id unless states.includes?(pair[2].id) %}
    {% end %}

    enum State
      {% for st in states %}
        {{st.camelcase}}
      {% end %}
    end

    getter state : State

    def initialize(@state : State)
    end

    {% for pair in transitions %}
      def {{pair[1].id}}! : State
        if @state == State::{{pair[0].id.camelcase}}
          @state = State::{{pair[2].id.camelcase}}
        else
          raise "Invalid transition '{{pair[1].id}}' from #{@state}"
        end
      end
    {% end %}
  end
end

define_fsm(CompilerJob, [
  {:idle, :parse, :analyzing},
  {:analyzing, :codegen, :linking},
  {:linking, :finish, :ready},
])

job = CompilerJob.new(:idle)
puts "Initial : #{job.state}"
puts "Step 1  : #{job.parse!}"
puts "Step 2  : #{job.codegen!}"
puts "Step 3  : #{job.finish!}"
`,
    },
  },
  {
    id: 'annotations_hooks',
    category: 'metaprogramming',
    label: 'Custom @[Annotations] & Compile-Time Reflection',
    summary: 'Inspects @type.instance_vars and custom user annotations at compile time with zero runtime overhead.',
    tags: ['@[Annotation]', '@type', 'macro finished', 'reflection'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `annotation Column
end

annotation Clamp
end

module SchemaModel
  macro included
    def self.schema_model_name : String
      {{ @type.name.stringify }}
    end
  end

  def schema_fields : Array(String)
    {% begin %}
      [
        {% for ivar in @type.instance_vars %}
          {{ ivar.name.stringify }},
        {% end %}
      ] of String
    {% end %}
  end

  def validate_and_dump : String
    {% begin %}
      errors = [] of String
      fields = [] of String
      {% for ivar in @type.instance_vars %}
        {% col = ivar.annotation(Column) %}
        {% label = col ? (col[:label] || ivar.name.stringify) : ivar.name.stringify %}
        {% if clamp = ivar.annotation(Clamp) %}
          if @{{ivar.name}} < {{clamp[:min]}} || @{{ivar.name}} > {{clamp[:max]}}
            errors << "{{label.id}}=#{@{{ivar.name}}} outside [{{clamp[:min]}}..{{clamp[:max]}}]"
          end
        {% end %}
        {% unless col && col[:hidden] %}
          fields << "{{label.id}}=#{@{{ivar.name}}.inspect}"
        {% end %}
      {% end %}
      status = errors.empty? ? "VALID" : "INVALID(#{errors.join(", ")})"
      "#{self.class.name}[#{status}] { #{fields.join(", ")} }"
    {% end %}
  end
end

struct CrystalSample
  include SchemaModel

  @[Column(label: "Specimen")]
  getter name : String

  @[Column(label: "Mohs")]
  @[Clamp(min: 1.0, max: 10.0)]
  getter hardness : Float64

  @[Column(hidden: true)]
  getter internal_token : String

  def initialize(@name : String, @hardness : Float64, @internal_token : String = "secret")
  end
end

sample = CrystalSample.new("Wavellite", 3.5)
puts "Reflected Model : #{CrystalSample.schema_model_name} -> fields=#{sample.schema_fields}"
puts sample.validate_and_dump
puts CrystalSample.new("ImpossibleGem", 12.8).validate_and_dump
`,
    },
  },
  {
    id: 'ecr_templates',
    category: 'metaprogramming',
    label: 'Compile-Time ECR Templates (Multi-File)',
    summary: 'Embeds .ecr templates directly into compiled Crystal IO streaming methods at build time.',
    tags: ['ECR', 'multi-file', 'templates', 'IO'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "ecr"

class BuildReport
  getter project : String
  getter target : String
  getter stages : Array(NamedTuple(name: String, ms: Float64))

  def initialize(@project, @target, @stages)
  end

  def total_ms : Float64
    @stages.sum(&.[:ms]).round(2)
  end

  ECR.def_to_s "report.ecr"
end

report = BuildReport.new(
  "wavellite",
  "wasm32-unknown-emscripten",
  [
    {name: "Parse & Normalize", ms: 4.2},
    {name: "Semantic Type Inference", ms: 185.6},
    {name: "LLVM 24 Wasm Codegen", ms: 312.4},
    {name: "In-Browser wasm-ld + Asyncify", ms: 94.8},
  ]
)

puts report.to_s
`,
      'report.ecr': `+-------------------------------------------------------+
| BUILD REPORT // <%= @project.upcase %> (<%= @target %>)
+-------------------------------------------------------+
<%- @stages.each_with_index do |st, idx| -%>
  [<%= idx + 1 %>/<%= @stages.size %>] <%= st[:name].ljust(30) %> <%= "%6.1f" % st[:ms] %> ms
<%- end -%>
+-------------------------------------------------------+
  TOTAL ELAPSED: <%= total_ms %> ms
+-------------------------------------------------------+`,
    },
  },
  {
    id: 'crystal_ast_parser',
    category: 'metaprogramming',
    label: 'Crystal Syntax Parser & AST Visitor',
    summary: 'Uses Crystal::Parser and Crystal::Visitor from the embedded stdlib to analyze Crystal source code.',
    tags: ['Crystal::Parser', 'AST', 'Visitor', 'compiler'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "compiler/crystal/syntax"

source = <<-CRYSTAL
  module Geometry
    struct Point
      getter x : Float64, y : Float64
      def initialize(@x : Float64, @y : Float64); end
      def norm : Float64
        Math.hypot(@x, @y)
      end
    end
  end
CRYSTAL

class AstInspector < Crystal::Visitor
  getter types = [] of String
  getter defs = [] of String
  getter calls = [] of String

  def visit(node : Crystal::ModuleDef | Crystal::ClassDef) : Bool
    kind = node.is_a?(Crystal::ModuleDef) ? "ModuleDef" : (node.struct? ? "StructDef" : "ClassDef")
    @types << "#{kind}(#{node.name})"
    true
  end

  def visit(node : Crystal::Def) : Bool
    ret = node.return_type ? " : #{node.return_type}" : ""
    @defs << "#{node.name}(#{node.args.map(&.name).join(", ")})#{ret}"
    true
  end

  def visit(node : Crystal::Call) : Bool
    recv = node.obj ? "#{node.obj}." : ""
    @calls << "#{recv}#{node.name}/#{node.args.size}"
    true
  end

  def visit(node : Crystal::ASTNode) : Bool
    true
  end
end

ast = Crystal::Parser.parse(source)
inspector = AstInspector.new
ast.accept(inspector)

puts "Parsed AST Node : #{ast.class}"
puts "Declared Types  : #{inspector.types.join(", ")}"
puts "Defined Methods : #{inspector.defs.join(" | ")}"
puts "Call Sites      : #{inspector.calls.join(", ")}"
`,
    },
  },
  {
    id: 'macro_hooks_method_missing',
    category: 'metaprogramming',
    label: 'Compile-Time Hooks (inherited & method_missing)',
    summary: 'Auto-registers plugin subclasses via macro inherited and compiles a type-checked finder DSL with method_missing.',
    tags: ['macro inherited', 'method_missing', 'hygienic %var', 'DSL'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Automatic subclass plugin registry using 'macro inherited'
abstract class TransformPass
  @@passes = [] of -> TransformPass

  def self.register(&factory : -> TransformPass) : Nil
    @@passes << factory
  end

  def self.build_pipeline : Array(TransformPass)
    @@passes.map(&.call)
  end

  macro inherited
    TransformPass.register { {{@type}}.new.as(TransformPass) }
  end

  abstract def apply(text : String) : String
end

class TrimWhitespacePass < TransformPass
  def apply(text : String) : String
    text.strip.gsub(/\\s+/, " ")
  end
end

class SlugifyPass < TransformPass
  def apply(text : String) : String
    text.downcase.gsub(/[^a-z0-9]+/, "-").strip('-')
  end
end

raw = "  Sol.Vin // Wavellite   Crystal 1.20!  "
slug = TransformPass.build_pipeline.reduce(raw) { |acc, pass| pass.apply(acc) }
puts "Auto-Registered Passes (#{TransformPass.build_pipeline.map(&.class.name).join(" -> ")}): #{slug}"

# 2. Compile-time typed finder DSL via 'macro method_missing' + hygienic %temp variables
record SpecimenRow, name : String, system : String, mohs : Float64

struct SpecimenTable
  def initialize(@rows : Array(SpecimenRow))
  end

  macro method_missing(call)
    {% name_str = call.name.stringify %}
    {% if name_str.starts_with?("find_by_") %}
      {% field = name_str[8..-1].id %}
      %needle = {{call.args[0]}}
      @rows.select { |r| r.{{field}} == %needle }
    {% else %}
      {% raise "Unsupported SpecimenTable query method: #{call.name}" %}
    {% end %}
  end
end

table = SpecimenTable.new([
  SpecimenRow.new("Wavellite", "Orthorhombic", 3.5),
  SpecimenRow.new("Topaz", "Orthorhombic", 8.0),
  SpecimenRow.new("Citrine", "Trigonal", 7.0),
])

ortho = table.find_by_system("Orthorhombic")
puts "find_by_system('Orthorhombic') -> #{ortho.map { |r| "#{r.name}(#{r.mohs})" }.join(", ")}"
`,
    },
  },

  // ===========================================================================
  // 4. CONCURRENCY & COOPERATIVE FIBERS
  // ===========================================================================
  {
    id: 'fibers_channels',
    category: 'concurrency',
    label: 'Cooperative Fibers, Channels & select',
    summary: 'Concurrent producer fibers communicating over typed Channels with select/timeout multiplexing.',
    tags: ['spawn', 'Channel', 'select', 'Asyncify'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `fast_ch = Channel(String).new(4)
slow_ch = Channel(String).new(4)

spawn(name: "fast-sensor") do
  3.times do |i|
    sleep 8.milliseconds
    fast_ch.send("FAST[##{i + 1}]")
  end
end

spawn(name: "slow-analyzer") do
  2.times do |i|
    sleep 14.milliseconds
    slow_ch.send("ANALYZER[##{i + 1}]")
  end
end

received = [] of String
5.times do
  select
  when msg = fast_ch.receive
    received << "from fast_ch -> #{msg}"
  when msg = slow_ch.receive
    received << "from slow_ch -> #{msg}"
  when timeout(500.milliseconds)
    received << "timeout!"
  end
end

puts "Multiplexed #{received.size} fiber events via Channel.select:"
received.each_with_index { |line, i| puts "  #{i + 1}. #{line}" }
`,
    },
  },
  {
    id: 'wait_group_mutex',
    category: 'concurrency',
    label: 'Structured WaitGroup, Mutex & Atomic',
    summary: 'Fan-out/fan-in worker pool using WaitGroup, fiber-safe Mutex, and lock-free Atomic counters.',
    tags: ['WaitGroup', 'Mutex', 'Atomic', 'fibers'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "wait_group"

total_ops = Atomic(Int64).new(0_i64)
mutex = Mutex.new
results = Hash(Int32, Int64).new

WaitGroup.wait do |wg|
  (1..6).each do |worker_id|
    wg.spawn do
      # Compute sum of cubes for this shard slice cooperatively
      partial = 0_i64
      (1..250).each do |k|
        v = (worker_id * k).to_i64
        partial += v * v
        Fiber.yield if k % 100 == 0
      end
      total_ops.add(250_i64)
      mutex.synchronize do
        results[worker_id] = partial
      end
    end
  end
end

puts "Completed atomic operations: #{total_ops.get}"
results.keys.sort!.each do |id|
  puts "  Worker ##{id} -> sum_of_squares = #{results[id]}"
end
`,
    },
  },
  {
    id: 'actor_pipeline_channels',
    category: 'concurrency',
    label: 'Multi-Stage Channel Pipeline & Stateful Actor',
    summary: 'Streams work across closed Channels (receive?) into a lock-free message-passing Actor fiber.',
    tags: ['Actor', 'Channel#close', 'receive?', 'pipeline'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Lock-free Actor encapsulating mutable state behind typed message structs
record AddMetric, bucket : String, delta : Int64
record SnapshotMetrics, reply : Channel(Hash(String, Int64))
alias LedgerMsg = AddMetric | SnapshotMetrics

class TelemetryActor
  @inbox = Channel(LedgerMsg).new(16)

  def initialize
    spawn(name: "telemetry-actor") do
      counts = Hash(String, Int64).new(0_i64)
      while msg = @inbox.receive?
        case msg
        in AddMetric
          counts[msg.bucket] += msg.delta
        in SnapshotMetrics
          msg.reply.send(counts.dup)
        end
      end
    end
  end

  def record(bucket : String, delta : Int64) : Nil
    @inbox.send(AddMetric.new(bucket, delta))
  end

  def snapshot : Hash(String, Int64)
    ch = Channel(Hash(String, Int64)).new(1)
    @inbox.send(SnapshotMetrics.new(ch))
    ch.receive
  end

  def shutdown : Nil
    @inbox.close
  end
end

actor = TelemetryActor.new
jobs_ch = Channel(Tuple(String, Int32)).new(8)
workers_done = Channel(Nil).new(3)

# Stage 1: Producer streams 12 jobs and closes jobs_ch
spawn do
  categories = ["parse", "codegen", "link"]
  12.times do |i|
    jobs_ch.send({categories[i % 3], (i + 1) * 10})
  end
  jobs_ch.close
end

# Stage 2: 3 parallel worker fibers drain jobs_ch via receive? until closed
3.times do
  spawn do
    while job = jobs_ch.receive?
      bucket, cost = job
      Fiber.yield
      actor.record(bucket, cost.to_i64)
    end
    workers_done.send(nil)
  end
end

3.times { workers_done.receive }
totals = actor.snapshot
actor.shutdown

puts "Actor Pipeline Totals (sum=#{totals.values.sum}):"
totals.keys.sort!.each do |k|
  puts "  #{k.ljust(8)} => #{totals[k]} units"
end
`,
    },
  },

  // ===========================================================================
  // 5. STANDARD LIBRARY & DATA FORMATS
  // ===========================================================================
  {
    id: 'json_yaml_serializable',
    category: 'stdlib',
    label: 'JSON::Serializable & YAML::Serializable',
    summary: 'Dual-format typed struct deserializing a YAML manifest and re-emitting pretty JSON and YAML.',
    tags: ['YAML', 'JSON', 'Serializable', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "json"
require "yaml"

struct ToolchainManifest
  include JSON::Serializable
  include YAML::Serializable

  getter name : String
  getter llvm_version : Int32

  @[JSON::Field(key: "wasmFeatures")]
  @[YAML::Field(key: "wasm_features")]
  getter wasm_features : Array(String)

  getter targets : Hash(String, Bool)
end

raw_yaml = File.read("toolchain.yml")
manifest = ToolchainManifest.from_yaml(raw_yaml)

puts "Parsed YAML -> #{manifest.name} (LLVM #{manifest.llvm_version}, #{manifest.wasm_features.size} Wasm features)"
puts "\\n--- Pretty JSON Output ---"
puts manifest.to_pretty_json

roundtrip = ToolchainManifest.from_json(manifest.to_json)
puts "\\nRoundtrip equality check: #{roundtrip == manifest}"
`,
      'toolchain.yml': `name: sol-vin/wavellite
llvm_version: 24
wasm_features:
  - wasm-exceptions
  - bulk-memory
  - mutable-globals
  - asyncify-fibers
targets:
  wasm32-unknown-emscripten: true
  browser-static-pages: true
`,
    },
  },
  {
    id: 'json_regex',
    category: 'stdlib',
    label: 'PCRE2 Named Regex & StringScanner Lexer',
    summary: 'PCRE2 named capture groups paired with StringScanner rule-based expression tokenization.',
    tags: ['PCRE2 Regex', 'StringScanner', 'JSON', 'lexer'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "json"
require "string_scanner"

struct ReleaseEntry
  include JSON::Serializable

  getter project : String
  getter version : String
  getter target : String
end

payload = %([
  {"project": "wavellite", "version": "0.1.5", "target": "wasm32-unknown-emscripten"},
  {"project": "opal",      "version": "0.4.2", "target": "wasm32-unknown-emscripten"},
  {"project": "carbon",    "version": "0.2.9", "target": "native"}
])

entries = Array(ReleaseEntry).from_json(payload)
semver_re = /^(?<major>\\d+)\\.(?<minor>\\d+)\\.(?<patch>\\d+)$/

entries.each do |entry|
  if m = semver_re.match(entry.version)
    puts "#{entry.project.ljust(10)} -> major=#{m["major"]} minor=#{m["minor"]} patch=#{m["patch"]} [#{entry.target}]"
  end
end

# StringScanner mini-lexer
scanner = StringScanner.new("let energy = 42.5 * (mohs + 3)")
tokens = [] of String
until scanner.eos?
  scanner.skip(/\\s+/)
  break if scanner.eos?
  if tok = scanner.scan(/[a-zA-Z_][a-zA-Z0-9_]*/)
    tokens << "IDENT(#{tok})"
  elsif tok = scanner.scan(/\\d+(?:\\.\\d+)?/)
    tokens << "NUM(#{tok})"
  elsif tok = scanner.scan(/[=+*()-]/)
    tokens << "OP(#{tok})"
  else
    scanner.offset += 1
  end
end
puts "\\nTokens: #{tokens.join(" ")}"
`,
    },
  },
  {
    id: 'csv_io_pipelines',
    category: 'stdlib',
    label: 'CSV Parser/Builder & IO::MultiWriter',
    summary: 'Reads a virtual CSV dataset with named headers, computes aggregates, and streams via IO pipelines.',
    tags: ['CSV', 'IO::Memory', 'IO::MultiWriter', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "csv"

rows = CSV.new(File.read("minerals.csv"), headers: true)
parsed = [] of NamedTuple(name: String, system: String, mohs: Float64, sg: Float64)

rows.each do |row|
  parsed << {
    name:   row["mineral"],
    system: row["system"],
    mohs:   row["mohs"].to_f64,
    sg:     row["specific_gravity"].to_f64,
  }
end

# Stream generated summary CSV simultaneously to two IO buffers with IO::MultiWriter
buf_a = IO::Memory.new
buf_b = IO::Memory.new
multi = IO::MultiWriter.new(buf_a, buf_b)

CSV.build(multi) do |csv|
  csv.row "mineral", "density_index"
  parsed.sort_by { |r| -r[:mohs] }.each do |r|
    csv.row r[:name], (r[:mohs] * r[:sg]).round(2)
  end
end

puts "Mirrored bytes match? #{buf_a.to_s == buf_b.to_s} (#{buf_a.bytesize} bytes)"
puts buf_a.to_s
`,
      'minerals.csv': `mineral,system,mohs,specific_gravity
Wavellite,Orthorhombic,3.5,2.36
Lapis Lazuli,Isometric,5.5,2.75
Citrine,Trigonal,7.0,2.65
Tourmaline,Trigonal,7.5,3.06
Topaz,Orthorhombic,8.0,3.53
`,
    },
  },
  {
    id: 'vfs_gzip',
    category: 'stdlib',
    label: 'Virtual FS, Gzip, Zip Archives & Checksums',
    summary: 'Reads workspace files from Emscripten MEMFS, builds Gzip and multi-entry Zip archives, and verifies SHA1/CRC32.',
    tags: ['Compress::Gzip', 'Compress::Zip', 'CRC32', 'VFS'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "compress/gzip"
require "compress/zip"
require "crystal/digest/sha1"
require "digest/crc32"

notes = File.read("notes.txt")
puts "Loaded notes.txt (#{notes.bytesize} bytes)"

# 1. Gzip file compression roundtrip
File.open("notes.txt.gz", "wb") do |file|
  Compress::Gzip::Writer.open(file) { |gz| gz.print(notes) }
end
roundtrip = File.open("notes.txt.gz", "rb") do |file|
  Compress::Gzip::Reader.open(file, &.gets_to_end)
end
puts "Gzip   : #{File.size("notes.txt.gz")} bytes (match=#{roundtrip == notes}, crc32=0x#{Digest::CRC32.hexdigest(roundtrip)}, sha1=#{Crystal::Digest::SHA1.hexdigest(roundtrip)[0, 16]}…)"

# 2. Multi-entry Zip archive in memory
zip_io = IO::Memory.new
Compress::Zip::Writer.open(zip_io) do |zip|
  zip.add("docs/notes.txt", notes)
  zip.add("meta.json", %({"entries":2,"wasm":true}))
end
zip_io.rewind

Compress::Zip::File.open(zip_io) do |zf|
  puts "Zip    : #{zf.entries.size} entries -> #{zf.entries.map { |e| "#{e.filename} (#{e.uncompressed_size}B)" }.join(", ")}"
end
`,
      'notes.txt': `Wavellite runs Crystal + LLVM 24 + wasm-ld inside an Emscripten virtual filesystem.
Non-Crystal project tabs are mounted directly in the runner's working directory!`,
    },
  },
  {
    id: 'digests_uuid_uri_base64',
    category: 'stdlib',
    label: 'Digests, UUID, URI, Base64 & Random::PCG32',
    summary: 'Pure-Crystal & LibZ digests (SHA-1, MD5, CRC32, Adler32), RFC UUIDs, URI query building, and seeded PRNG.',
    tags: ['UUID', 'URI', 'Base64', 'Digest'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "base64"
require "crystal/digest/md5"
require "crystal/digest/sha1"
require "digest/adler32"
require "digest/crc32"
require "random/pcg32"
require "uri"
require "uuid"

msg = "sol.vin // wavellite crystal wasm"
b64 = Base64.urlsafe_encode(msg, padding: false)

puts "Payload  : #{msg}"
puts "Base64URL: #{b64} -> decoded_ok=#{Base64.decode_string(b64) == msg}"
puts "SHA-1    : #{Crystal::Digest::SHA1.hexdigest(msg)}"
puts "MD5      : #{Crystal::Digest::MD5.hexdigest(msg)}"
puts "CRC32    : 0x#{Digest::CRC32.hexdigest(msg)} | Adler32: 0x#{Digest::Adler32.hexdigest(msg)}"
puts "UUID v4  : #{UUID.random}"

uri = URI.parse("https://sol.vin/wavellite/run")
uri.query_params = URI::Params{"target" => "wasm32", "release" => "true", "palette" => "warm_paper"}
puts "Built URI: #{uri}"

# Deterministic seeded PCG32 pseudo-random sequence
rng = Random::PCG32.new(0x501_714_u64)
rolls = Array.new(8) { rng.rand(1..20) }
puts "PCG32 d20: #{rolls}"
`,
    },
  },
  {
    id: 'time_complex_log',
    category: 'stdlib',
    label: 'Time, Complex Numbers & Structured Log',
    summary: 'UTC Time arithmetic, Euler Complex roots of unity, and structured key-value Log formatting.',
    tags: ['Time::Span', 'Complex', 'Math', 'Log'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "complex"
require "log"

# 1. Time & Time::Span calendar/monotonic arithmetic
anchor = Time.utc(2026, 12, 15, 12, 0, 0)
window = 2.days + 6.hours + 45.minutes
puts "Anchor UTC : #{anchor.to_rfc3339}"
puts "+ Window   : #{(anchor + window).to_s("%Y-%m-%d %H:%M:%S UTC")} (#{window.total_hours} hours)"

# 2. Complex numbers & Euler's identity: e^(i*pi) + 1 == 0
i_pi = Complex.new(0.0, Math::PI)
euler = Math.exp(i_pi) + 1.0
puts "Euler      : |e^(i*π) + 1| = #{euler.abs} (≈ 0.0)"

puts "5th Roots of Unity:"
5.times do |k|
  theta = 2.0 * Math::PI * k / 5.0
  root = Complex.new(Math.cos(theta), Math.sin(theta))
  puts "  ζ^#{k} = #{root.real.round(4)} + #{root.imag.round(4)}i (|ζ|=#{root.abs.round(4)})"
end

# 3. Structured Crystal Log with custom formatter & metadata context
backend = Log::IOBackend.new(STDOUT, formatter: Log::ShortFormat)
Log.setup(:info, backend)
log = Log.for("wavellite.runtime")
Log.context.set(target: "wasm32", asyncify: true)
log.info { "Sandbox initialized cleanly" }
log.warn &.emit("Cache threshold check", units: 14, heap_mb: 32.5)
`,
    },
  },
  {
    id: 'cli_option_parser',
    category: 'stdlib',
    label: 'CLI OptionParser & ARGV Flags',
    summary: 'Parses pre-seeded command-line arguments (ARGV) from the Input / ARGV tab using OptionParser.',
    tags: ['OptionParser', 'ARGV', 'CLI'],
    entry: 'main.cr',
    argv: '--title "Crystal Sieve" --limit 40 --format table',
    stdin: '',
    files: {
      'main.cr': `require "option_parser"

title = "Prime Report"
limit = 25
format = "compact"

OptionParser.parse(ARGV) do |parser|
  parser.banner = "Usage: main [options]"
  parser.on("-t TITLE", "--title=TITLE", "Report header") { |v| title = v }
  parser.on("-l N", "--limit=N", "Upper integer bound") { |v| limit = v.to_i }
  parser.on("-f FMT", "--format=FMT", "Output style (compact | table)") { |v| format = v }
end

puts "ARGV   : #{ARGV.inspect} (edit in the [ INPUT / ARGV ] tab!)"
puts "Header : #{title} (limit=#{limit}, format=#{format})"

primes = (2..limit).select { |n| (2..Math.sqrt(n).to_i).none? { |d| n % d == 0 } }
if format == "table"
  primes.each_slice(6).with_index do |row, idx|
    puts "  Row ##{idx + 1}: #{row.map(&.to_s.rjust(4)).join(" ")}"
  end
else
  puts "Primes : #{primes.join(", ")}"
end
`,
    },
  },
  {
    id: 'crystal_spec_bdd',
    category: 'stdlib',
    label: 'Built-In Spec BDD Test Suite (require "spec")',
    summary: 'Runs Crystal’s standard BDD testing framework (describe / context / it / should) inside the browser.',
    tags: ['Spec', 'BDD', 'testing', 'expect_raises'],
    entry: 'main.cr',
    argv: '--verbose',
    stdin: '',
    files: {
      'main.cr': `require "spec"

def fibonacci(n : Int32) : Int64
  raise ArgumentError.new("n must be >= 0") if n < 0
  a, b = 0_i64, 1_i64
  n.times { a, b = b, a + b }
  a
end

describe "Crystal Spec in WebAssembly" do
  describe "#fibonacci" do
    it "computes base cases" do
      fibonacci(0).should eq(0_i64)
      fibonacci(1).should eq(1_i64)
    end

    it "computes larger terms accurately" do
      fibonacci(10).should eq(55_i64)
      fibonacci(20).should eq(6765_i64)
    end

    it "raises ArgumentError on negative input" do
      expect_raises(ArgumentError, /must be >= 0/) do
        fibonacci(-3)
      end
    end
  end

  context "Set & Slice invariants" do
    it "preserves UTF-8 byte slices" do
      bytes = "sol.vin".to_slice
      bytes.size.should eq(7)
      String.new(bytes[0, 3]).should eq("sol")
    end
  end
end
`,
    },
  },
  {
    id: 'ini_prettyprint_path',
    category: 'stdlib',
    label: 'INI Config, POSIX Path & PrettyPrint Formatter',
    summary: 'Builds and parses INI sections, normalizes Path objects, and formats recursive trees with PrettyPrint.',
    tags: ['INI', 'Path', 'PrettyPrint', 'formatting'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "ini"
require "pretty_print"

# 1. INI generation & parsing
ini_text = INI.build({
  "compiler" => {
    "target" => "wasm32-unknown-emscripten",
    "llvm"   => "24",
  },
  "runtime" => {
    "asyncify" => "true",
    "pty"      => "xterm.js",
  },
}, space: true)

parsed = INI.parse(ini_text)
puts "INI Sections: #{parsed.keys} -> target=#{parsed["compiler"]["target"]}, pty=#{parsed["runtime"]["pty"]}"

# 2. Cross-platform Path normalization & decomposition
raw_path = Path.posix("/work/project/src/../lib/opal/src/opal.cr")
clean = raw_path.normalize
puts "Normalized  : #{clean} (parent=#{clean.dirname}, stem=#{clean.stem}, ext=#{clean.extension})"

# 3. Width-aware Wadler/Lindig structural layout via PrettyPrint
class PlanNode
  getter op : String
  getter children : Array(PlanNode)

  def initialize(@op : String, @children = [] of PlanNode)
  end

  def pretty_print(pp : PrettyPrint) : Nil
    pp.group(2, "#{@op}(", ")") do
      if @children.empty?
        pp.text "leaf"
      else
        pp.breakable ""
        @children.each_with_index do |child, idx|
          if idx > 0
            pp.text ","
            pp.breakable " "
          end
          child.pretty_print(pp)
        end
      end
    end
  end
end

plan = PlanNode.new("LinkWasm", [
  PlanNode.new("CodegenLLVM24", [PlanNode.new("TypeInfer"), PlanNode.new("Monomorphize")]),
  PlanNode.new("BinaryenAsyncify"),
])

puts "\\n--- PrettyPrint (width: 42) ---"
PrettyPrint.format(plan, STDOUT, 42)
puts
`,
    },
  },
  {
    id: 'html_mime_bsearch',
    category: 'stdlib',
    label: 'HTML Escaping, MIME Registry & Binary Search',
    summary: 'Sanitizes untrusted HTML entities, queries and extends MIME media types, and runs O(log N) Array#bsearch.',
    tags: ['HTML', 'MIME', 'bsearch', 'security'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "html"
require "mime"

# 1. Safe HTML entity escaping & unescaping
raw_snippet = %(<script>alert("xss & 'quotes'")</script>)
escaped = HTML.escape(raw_snippet)
puts "Escaped  : #{escaped}"
puts "Restored : #{HTML.unescape(escaped) == raw_snippet}"

# 2. MIME media-type lookup & custom extension registration
MIME.register(".cr", "text/x-crystal")
["index.html", "wavellite_compiler.wasm", "main.cr", "archive.zip", "custom.unknown"].each do |fname|
  media = MIME.from_filename?(fname) || "application/octet-stream (fallback)"
  puts "  MIME(#{fname.ljust(24)}) => #{media}"
end

# 3. O(log N) monotonic binary search via Array#bsearch & Range#bsearch
thresholds = [50, 120, 250, 500, 1000, 2500]
first_ge_300 = thresholds.bsearch { |x| x >= 300 }
idx_ge_300 = thresholds.bsearch_index { |x| x >= 300 }
puts "\\nbsearch >= 300 : value=#{first_ge_300} at index=#{idx_ge_300}"

# Continuous floating-point cube root of 42.0 via Range#bsearch
cube_root_42 = (0.0..10.0).bsearch { |x| x * x * x >= 42.0 }.not_nil!
puts "cbrt(42.0)     : #{cube_root_42.round(8)} (check^3=#{(cube_root_42 ** 3).round(6)})"
`,
    },
  },

  // ===========================================================================
  // 6. LOW-LEVEL MEMORY & C ABI INTEROP
  // ===========================================================================
  {
    id: 'pointers_slices_byteformat',
    category: 'low_level',
    label: 'Pointers, Slices, StaticArray & IO::ByteFormat',
    summary: 'Zero-copy Bytes slicing, stack StaticArrays, binary packet framing, and Boehm GC heap telemetry.',
    tags: ['Slice/Bytes', 'StaticArray', 'IO::ByteFormat', 'Pointer'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Binary wire-protocol packet encoding/decoding with IO::ByteFormat::BigEndian
packet = IO::Memory.new
IO::ByteFormat::BigEndian.encode(0x5741_5645_u32, packet) # Magic 'WAVE'
IO::ByteFormat::BigEndian.encode(1024_u16, packet)        # Payload tag
IO::ByteFormat::LittleEndian.encode(3.141592653589793, packet)

raw : Bytes = packet.to_slice
puts "Packet Hex (#{raw.size}B): #{raw.hexstring}"

magic = IO::ByteFormat::BigEndian.decode(UInt32, raw[0, 4])
tag = IO::ByteFormat::BigEndian.decode(UInt16, raw[4, 2])
pi_val = IO::ByteFormat::LittleEndian.decode(Float64, raw[6, 8])
puts "Decoded -> magic=0x#{magic.to_s(16).upcase} (#{String.new(raw[0, 4])}), tag=#{tag}, pi=#{pi_val}"

# 2. Stack-allocated StaticArray(T, N) & direct Pointer(T) in-place reversal
arr = StaticArray[10, 20, 30, 40, 50, 60]
ptr : Pointer(Int32) = arr.to_unsafe
(arr.size // 2).times do |i|
  ptr[i], ptr[arr.size - 1 - i] = ptr[arr.size - 1 - i], ptr[i]
end
puts "Reversed StaticArray on Wasm stack: #{arr}"

stats = GC.stats
puts "Boehm GC Heap: #{(stats.heap_size / 1024.0).round(1)} KB (free=#{(stats.free_bytes / 1024.0).round(1)} KB)"
`,
    },
  },
  {
    id: 'c_abi_extern_qsort',
    category: 'low_level',
    label: 'C ABI Interop (LibC qsort Callback & C Unions)',
    summary: 'Calls WebAssembly libc qsort with a Crystal function-pointer callback and inspects IEEE-754 float bits.',
    tags: ['lib LibC', '@[Extern]', 'C union', 'function pointer'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Direct zero-overhead C bindings against WebAssembly libc & libm
lib LibWasmC
  union FloatBits
    f : Float32
    u : UInt32
  end

  @[Extern]
  struct Pair
    key : Int32
    weight : Float64
  end

  fun qsort(base : Void*, nmemb : LibC::SizeT, size : LibC::SizeT, compar : (Void*, Void* -> Int32)) : Void
  fun hypot(x : Float64, y : Float64) : Float64
end

# 1. IEEE-754 Float32 bit representation via C union
fb = LibWasmC::FloatBits.new
fb.f = -42.5_f32
sign = (fb.u >> 31) & 1
exp = ((fb.u >> 23) & 0xff).to_i - 127
mant = fb.u & 0x7f_ffff
puts "IEEE-754(-42.5_f32) -> bits=0x#{fb.u.to_s(16).upcase} (sign=#{sign}, exp=2^#{exp}, mant=0x#{mant.to_s(16)})"

# 2. Sort an @[Extern] C struct buffer in-place using libc qsort + a Crystal Proc callback!
items = [
  LibWasmC::Pair.new(key: 3, weight: 92.4),
  LibWasmC::Pair.new(key: 1, weight: 14.8),
  LibWasmC::Pair.new(key: 4, weight: 55.1),
  LibWasmC::Pair.new(key: 2, weight: 7.25),
]

cmp = ->(a : Void*, b : Void*) : Int32 {
  pa = a.as(LibWasmC::Pair*).value
  pb = b.as(LibWasmC::Pair*).value
  pa.weight < pb.weight ? -1 : (pa.weight > pb.weight ? 1 : 0)
}

LibWasmC.qsort(items.to_unsafe.as(Void*), items.size, sizeof(LibWasmC::Pair), cmp)
puts "Sorted via C qsort  -> #{items.map { |p| "##{p.key}:#{p.weight}" }.join(", ")}"
puts "LibWasmC.hypot(3,4) -> #{LibWasmC.hypot(3.0, 4.0)}"
`,
    },
  },
  {
    id: 'bitfields_wrapping_intrinsics',
    category: 'low_level',
    label: 'Bit Intrinsics, Wrapping Math & FNV-1a Bytes',
    summary: 'LLVM Wasm bit-manipulation intrinsics (popcount/clz/ctz/rotl/bswap), wrapping operators, and 64-bit FNV-1a.',
    tags: ['Intrinsics', 'popcount', 'wrapping &*', 'FNV-1a'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. LLVM / WebAssembly hardware integer bit intrinsics
word = 0x00F0_A5C0_u32
puts "Word         : 0x#{word.to_s(16, precision: 8, upcase: true)}"
puts "popcount     : #{word.popcount} set bits"
puts "clz / ctz    : leading_zeros=#{word.leading_zeros_count}, trailing_zeros=#{word.trailing_zeros_count}"
puts "bit_length   : #{word.bit_length} | rotate_left(8)=0x#{word.rotate_left(8).to_s(16, precision: 8, upcase: true)}"
puts "byte_swap    : 0x#{word.byte_swap.to_s(16, precision: 8, upcase: true)}"

# 2. Checked arithmetic (OverflowError) vs explicit wrapping (&+, &-, &*)
max_u8 = UInt8::MAX
checked_status = begin
  _ = max_u8 + 1_u8
  "unexpected"
rescue OverflowError
  "caught OverflowError on 255_u8 + 1_u8"
end
puts "Checked (+)  : #{checked_status}"
puts "Wrapping(&+) : 255_u8 &+ 1_u8 = #{max_u8 &+ 1_u8}"

# 3. Allocation-free 64-bit FNV-1a hash using wrapping '&*' over Bytes
def fnv1a_64(data : Bytes) : UInt64
  hash = 0xcbf29ce484222325_u64
  prime = 0x00000100000001b3_u64
  data.each do |byte|
    hash ^= byte.to_u64
    hash = hash &* prime
  end
  hash
end

["", "crystal", "wavellite-wasm32"].each do |s|
  digest = fnv1a_64(s.to_slice)
  puts "  FNV-1a(#{s.inspect.ljust(19)}) => 0x#{digest.to_s(16, precision: 16, upcase: true)}"
end
`,
    },
  },

  // ===========================================================================
  // 7. NETWORKING & WEB
  // ===========================================================================
  {
    id: 'http_ws_server',
    category: 'networking',
    label: 'HTTP & WebSocket Server (Test in Network Tab)',
    summary: 'Binds a live HTTP::Server + WebSocketHandler on :8080 for interactive requests from the Network tab.',
    tags: ['HTTP::Server', 'WebSocket', 'interactive', ':8080'],
    interactive: true,
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "http/server"
require "json"

ws_handler = HTTP::WebSocketHandler.new do |ws, ctx|
  next unless ctx.request.path == "/ws"
  puts "[WS] Client connected to /ws"
  ws.send("Connected to Wavellite Crystal WebAssembly WebSocket!")
  ws.on_message do |msg|
    puts "[WS] Received: #{msg}"
    ws.send("Crystal WASM echo: #{msg.upcase}")
  end
  ws.on_close do
    puts "[WS] Client disconnected"
  end
end

requests = 0

server = HTTP::Server.new([ws_handler]) do |context|
  requests += 1
  path = context.request.path
  puts "[HTTP] #{context.request.method} #{path} (request ##{requests})"

  case path
  when "/api/status"
    context.response.content_type = "application/json"
    context.response.print({
      server:   "Wavellite Crystal HTTP::Server",
      crystal:  Crystal::VERSION,
      requests: requests,
      wasm:     true,
    }.to_json)
  else
    context.response.content_type = "text/html; charset=utf-8"
    context.response.print <<-HTML
      <!doctype html>
      <html>
      <body style="font-family:monospace;background:#faf6ee;color:#1c1c1e;padding:20px">
        <h2 style="margin-top:0">◆ Crystal HTTP::Server in WebAssembly</h2>
        <p>Served live from inside your browser Worker (Request <b>##{requests}</b> to <code>#{path}</code>).</p>
        <p>Try <code>GET /api/status</code> or open <code>ws://localhost:8080/ws</code> in the <b>Network</b> tab!</p>
      </body>
      </html>
    HTML
  end
end

address = server.bind_tcp("127.0.0.1", 8080)
puts "[SERVER] Listening on http://#{address} (and ws://#{address}/ws)"
puts "[HINT] Switch to the [ NETWORK ] tab on the right to send HTTP requests or WebSocket frames!"
server.listen
`,
    },
  },
  {
    id: 'http_fullstack_roundtrip',
    category: 'networking',
    label: 'Self-Testing HTTP::Server + Client + WebSocket',
    summary: 'Spawns an in-process REST & WebSocket server, exercises GET/POST and WS frames via client fibers, and exits 0.',
    tags: ['HTTP::Client', 'HTTP::Server', 'HTTP::WebSocket', 'REST'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "http/server"
require "http/client"
require "http/web_socket"
require "json"

notes = ["Wavellite booted"]

ws_handler = HTTP::WebSocketHandler.new do |ws, ctx|
  next unless ctx.request.path == "/events"
  ws.on_message do |msg|
    ws.send("ACK(#{msg.upcase}, count=#{notes.size})")
    ws.close
  end
end

server = HTTP::Server.new([ws_handler]) do |ctx|
  case {ctx.request.method, ctx.request.path}
  when {"GET", "/notes"}
    ctx.response.content_type = "application/json"
    ctx.response.print({notes: notes}.to_json)
  when {"POST", "/notes"}
    body = ctx.request.body.try(&.gets_to_end) || ""
    payload = JSON.parse(body)
    notes << payload["item"].as_s
    ctx.response.status_code = 201
    ctx.response.content_type = "application/json"
    ctx.response.print({created: true, total: notes.size}.to_json)
  else
    ctx.response.status_code = 404
  end
end

addr = server.bind_tcp("127.0.0.1", 8192)
spawn { server.listen }
Fiber.yield

post_res = HTTP::Client.post(
  "http://127.0.0.1:#{addr.port}/notes",
  headers: HTTP::Headers{"Content-Type" => "application/json"},
  body: {item: "Asyncify fibers"}.to_json
)
puts "POST /notes -> #{post_res.status_code} #{post_res.body}"

get_res = HTTP::Client.get("http://127.0.0.1:#{addr.port}/notes")
puts "GET  /notes -> #{get_res.status_code} #{get_res.body}"

ws = HTTP::WebSocket.new("ws://127.0.0.1:#{addr.port}/events")
ws.on_message { |frame| puts "WS  /events -> #{frame}" }
spawn do
  Fiber.yield
  ws.send("ping-from-client")
end
ws.run
server.close
`,
    },
  },
  {
    id: 'tcp_udp_loopback',
    category: 'networking',
    label: 'TCP & UDP Loopback + Cooperative Fibers',
    summary: 'Concurrent multi-fiber TCPServer/TCPSocket streams and UDPSocket datagram roundtrips.',
    tags: ['TCPServer', 'TCPSocket', 'UDPSocket', 'loopback'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "socket"

# Dedicated fiber helper binds each accepted TCPSocket to its own parameter
def spawn_tcp_echo_handler(client : TCPSocket) : Nil
  spawn do
    begin
      if line = client.gets
        client.puts "TCP_ACK(#{line.strip.reverse})"
      end
    rescue IO::Error
    ensure
      client.close rescue nil
    end
  end
end

def spawn_tcp_client_probe(word : String, out_ch : Channel(String)) : Nil
  spawn do
    TCPSocket.open("127.0.0.1", 9001) do |sock|
      sock.puts(word)
      out_ch.send("#{word} -> #{sock.gets}")
    end
  end
end

udp_done = Channel(Nil).new(1)

# 1. Multi-Fiber TCP Echo Server on 127.0.0.1:9001
tcp_server = TCPServer.new("127.0.0.1", 9001)
spawn do
  begin
    while client = tcp_server.accept?
      spawn_tcp_echo_handler(client)
    end
  rescue IO::Error
  end
end

# 2. UDP Datagram Telemetry Receiver on 127.0.0.1:9002
udp_server = UDPSocket.new
udp_server.bind("127.0.0.1", 9002)
spawn do
  msg, sender = udp_server.receive
  udp_server.send("UDP_PONG:#{msg.upcase}", to: sender)
  udp_done.send(nil)
end

Fiber.yield

# Test TCP roundtrip across 3 concurrent client fibers
tcp_results = Channel(String).new(3)
["wavellite", "crystal", "asyncify"].each do |word|
  spawn_tcp_client_probe(word, tcp_results)
end

replies = Array.new(3) { tcp_results.receive }.sort!
replies.each { |line| puts "[TCP] #{line}" }

# Test UDP datagram roundtrip
udp_client = UDPSocket.new
udp_client.connect("127.0.0.1", 9002)
udp_client.send("mineral-telemetry-ok")
reply, _addr = udp_client.receive
puts "[UDP] #{reply}"

udp_done.receive
udp_client.close
udp_server.close
tcp_server.close
`,
    },
  },
  {
    id: 'dual_tcp_udp_interactive',
    category: 'networking',
    label: 'Live Dual TCP (:9090) & UDP (:9091) KV Server',
    summary: 'Binds both a stateful line-protocol TCP KV server (:9090) and UDP telemetry responder (:9091) for live Network tab testing.',
    tags: ['TCPServer :9090', 'UDPSocket :9091', 'interactive', 'multi-port'],
    interactive: true,
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "socket"

store = {
  "mineral" => "Wavellite",
  "system"  => "Orthorhombic",
  "mohs"    => "3.5",
}
ops_count = 0

def handle_kv_session(client : TCPSocket, store : Hash(String, String), on_op : -> Int32) : Nil
  spawn do
    begin
      while raw = client.gets
        parts = raw.strip.split(' ', 3)
        cmd = (parts[0]? || "").upcase
        seq = on_op.call
        reply = case cmd
                when "PING"
                  "PONG (op ##{seq})"
                when "GET"
                  key = parts[1]? || ""
                  val = store[key]?
                  val ? "VALUE #{key}=#{val}" : "ERR missing '#{key}'"
                when "SET"
                  key = parts[1]? || ""
                  val = parts[2]? || ""
                  if key.empty?
                    "ERR usage: SET <key> <val>"
                  else
                    store[key] = val
                    "OK #{key}=#{val} (keys=#{store.size})"
                  end
                when "KEYS"
                  "KEYS #{store.keys.sort.join(",")}"
                else
                  "COMMANDS: PING | KEYS | GET <k> | SET <k> <v>"
                end
        puts "[TCP :9090] #{raw.strip} -> #{reply}"
        client.puts(reply)
      end
    rescue IO::Error
    ensure
      client.close rescue nil
    end
  end
end

tcp_server = TCPServer.new("127.0.0.1", 9090)
udp_server = UDPSocket.new
udp_server.bind("127.0.0.1", 9091)

bump_op = -> : Int32 { ops_count += 1; ops_count }

spawn do
  begin
    while client = tcp_server.accept?
      puts "[TCP :9090] Client connected"
      handle_kv_session(client, store, bump_op)
    end
  rescue IO::Error
  end
end

puts "[SERVER] Dual virtual sockets listening:"
puts "  1) TCP 127.0.0.1:9090 -> Raw TCP KV commands (PING, KEYS, GET mineral, SET hardness 3.5)"
puts "  2) UDP 127.0.0.1:9091 -> UDP Datagram telemetry (STATS or any payload)"
puts "[HINT] Click a port chip above or open [ NETWORK ] to test [ RAW TCP ] and [ UDP DATAGRAM ]!"

loop do
  msg, sender = udp_server.receive
  seq = bump_op.call
  clean = msg.strip
  out = if clean.upcase == "STATS"
          "UDP_STATS keys=#{store.size} ops=#{seq}"
        else
          "UDP_ACK[##{seq}] len=#{clean.bytesize} payload=#{clean.upcase}"
        end
  puts "[UDP :9091] #{clean.inspect} -> #{out}"
  udp_server.send(out, to: sender)
end
`,
    },
  },

  // ===========================================================================
  // 8. INTERACTIVE TERMINAL, SHARDS & TUIS
  // ===========================================================================
  {
    id: 'opal_tui',
    category: 'tui_shards',
    label: 'Opal Interactive TUI (shard.yml + xterm.js)',
    summary: 'Downloads sol-vin/opal from GitHub and launches a live raw-mode TEA TUI with keyboard, mouse, and resize.',
    tags: ['sol-vin/opal', 'shard.yml', 'raw TUI', 'xterm.js'],
    interactive: true,
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_opal_demo
version: 0.1.0

dependencies:
  opal:
    github: sol-vin/opal
    branch: main
`,
      'main.cr': `require "opal"

class MineralDashboard
  include Opal::TEA::Model

  MINERALS = [
    {"Wavellite", "Al3(PO4)2(OH,F)3·5H2O", "Orthorhombic", 3.5},
    {"Lapis Lazuli", "(Na,Ca)8(AlSiO4)6(S,SO4)2", "Isometric", 5.5},
    {"Citrine", "SiO2", "Trigonal", 7.0},
    {"Tourmaline", "NaFe3Al6(BO3)3Si6O18(OH)4", "Trigonal", 7.5},
  ]

  getter selected : Int32
  getter energy : Int32
  getter clicks : Int32
  getter last_mouse : String
  getter cols : Int32
  getter rows : Int32

  def initialize(
    @selected = 0,
    @energy = 60,
    @clicks = 0,
    @last_mouse = "click anywhere",
    @cols = 80,
    @rows = 24,
  )
  end

  def init : Opal::TEA::Cmd
    Opal::TEA::Cmd.none
  end

  def update(msg : Opal::TEA::Msg) : {Opal::TEA::Model, Opal::TEA::Cmd}
    case msg
    when Opal::TEA::WindowSizeMsg
      {MineralDashboard.new(@selected, @energy, @clicks, @last_mouse, msg.width, msg.height), Opal::TEA::Cmd.none}
    when Opal::TEA::MouseMsg
      if msg.left_click?
        row_idx = (msg.y - 6).clamp(0, MINERALS.size - 1)
        info = "(#{msg.x}, #{msg.y})"
        {MineralDashboard.new(row_idx, @energy, @clicks + 1, info, @cols, @rows), Opal::TEA::Cmd.none}
      else
        {self, Opal::TEA::Cmd.none}
      end
    when Opal::TEA::KeyMsg
      if msg.matches?("q") || msg.matches?("esc") || msg.matches?("ctrl+c")
        {self, Opal::TEA::Cmd.quit}
      elsif msg.matches?("up") || msg.matches?("k")
        nxt = (@selected - 1) % MINERALS.size
        {MineralDashboard.new(nxt, @energy, @clicks, @last_mouse, @cols, @rows), Opal::TEA::Cmd.none}
      elsif msg.matches?("down") || msg.matches?("j")
        nxt = (@selected + 1) % MINERALS.size
        {MineralDashboard.new(nxt, @energy, @clicks, @last_mouse, @cols, @rows), Opal::TEA::Cmd.none}
      elsif msg.matches?("right") || msg.matches?("l") || msg.char == '+' || msg.char == '='
        {MineralDashboard.new(@selected, (@energy + 10).clamp(0, 100), @clicks, @last_mouse, @cols, @rows), Opal::TEA::Cmd.none}
      elsif msg.matches?("left") || msg.matches?("h") || msg.char == '-'
        {MineralDashboard.new(@selected, (@energy - 10).clamp(0, 100), @clicks, @last_mouse, @cols, @rows), Opal::TEA::Cmd.none}
      else
        {self, Opal::TEA::Cmd.none}
      end
    else
      {self, Opal::TEA::Cmd.none}
    end
  end

  def view : String
    cur = MINERALS[@selected]
    filled = (@energy // 5).clamp(0, 20)
    gauge = "█" * filled + "░" * (20 - filled)

    title_pad = " " * 14
    sub_plain = "  Viewport: #{@cols}x#{@rows} • Clicks: #{@clicks} (#{@last_mouse})"
    sub_padded = sub_plain.size >= 62 ? sub_plain[0, 62] : sub_plain.ljust(62)

    String.build do |io|
      io << "\\e[2J\\e[H"
      io << "\\e[1;32m╭──────────────────────────────────────────────────────────────╮\\e[0m\\n"
      io << "\\e[1;32m│\\e[0m  ◆ \\e[1mOpal TEA TUI inside Wavellite WebAssembly\\e[0m   #{title_pad}\\e[1;32m│\\e[0m\\n"
      io << "\\e[1;32m│\\e[0m\\e[90m#{sub_padded}\\e[0m\\e[1;32m│\\e[0m\\n"
      io << "\\e[1;32m╰──────────────────────────────────────────────────────────────╯\\e[0m\\n\\n"

      MINERALS.each_with_index do |m, idx|
        if idx == @selected
          io << "  \\e[1;32m❯ " << m[0].ljust(15) << "\\e[0m \\e[36m" << m[2].ljust(14) << "\\e[0m Mohs " << m[3] << "\\n"
        else
          io << "    " << m[0].ljust(15) << " \\e[90m" << m[2].ljust(14) << " Mohs " << m[3] << "\\e[0m\\n"
        end
      end

      io << "\\n  \\e[1mSelected Formula:\\e[0m \\e[33m#{cur[1]}\\e[0m\\n"
      io << "  \\e[1mLattice Energy  :\\e[0m \\e[34m[#{gauge}] #{@energy}%\\e[0m\\n\\n"
      io << "  \\e[90mControls: [↑/↓ or j/k] Select • [←/→ or -/+] Energy • [Click] Mouse • [q] Quit\\e[0m\\n"
    end
  end
end

final = Opal::TEA::Program.new(MineralDashboard.new).run.as(MineralDashboard)
puts "Exited Opal TUI cleanly! Final selection: #{MineralDashboard::MINERALS[final.selected][0]} (Energy #{final.energy}%)"
`,
    },
  },
  {
    id: 'stdin_stats',
    category: 'tui_shards',
    label: 'STDIN Stream & Interactive PTY Prompt',
    summary: 'Processes pre-seeded STDIN numbers or reads live cooked-mode terminal lines until EOF ([ EOF ] / Ctrl+D).',
    tags: ['STDIN', 'PTY', 'cooked mode', 'statistics'],
    entry: 'main.cr',
    stdin: '42\n108\n19\n256\n75\n',
    files: {
      'main.cr': `# Clear the [ INPUT / ARGV ] STDIN box before clicking [ RUN ] to type live in the terminal!
puts "Reading numeric stream from STDIN (tty?=#{STDIN.tty?})..."
values = STDIN.each_line.compact_map(&.strip.to_f64?).to_a

if values.empty?
  puts "No numeric values received (type numbers and click [ EOF ] or press Ctrl+D)."
else
  sorted = values.sort
  sum = sorted.sum
  mean = sum / sorted.size
  mid = sorted.size // 2
  median = sorted.size.odd? ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2.0
  puts "Count  : #{sorted.size}"
  puts "Sum    : #{sum}"
  puts "Mean   : #{mean.round(2)}"
  puts "Median : #{median.round(2)}"
  puts "Range  : #{sorted.first} .. #{sorted.last}"
end
`,
    },
  },
  {
    id: 'shard_markd_markdown',
    category: 'tui_shards',
    label: 'GitHub Shard: icyleaf/markd (Markdown -> HTML)',
    summary: 'Resolves and caches icyleaf/markd via shard.yml in-browser and compiles CommonMark Markdown to HTML.',
    tags: ['shard.yml', 'icyleaf/markd', 'IndexedDB', 'Markdown'],
    hasShards: true,
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_markdown_demo
version: 0.1.0

dependencies:
  markd:
    github: icyleaf/markd
    version: ~> 0.6.0
`,
      'main.cr': `require "markd"

markdown = File.read("article.md")
html = Markd.to_html(markdown)

puts "--- Rendered HTML (#{html.bytesize} bytes) ---"
puts html
`,
      'article.md': `# Wavellite Browser Shards

Wavellite resolves **Crystal shards** directly from \`shard.yml\`:

- Zero server-side \`shards\` binary
- Cached in browser \`IndexedDB\`
- Compiled to WebAssembly via \`sol-vin/crystal\` + LLVM 24
`,
    },
  },
];
