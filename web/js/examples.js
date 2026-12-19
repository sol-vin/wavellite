// =============================================================================
// Curated Tiered Crystal Feature Catalog & Whole-Program Workspaces (86 Items)
// =============================================================================
// Organized across 4 progressive tracks and 16 dedicated categories:
//   01 // BASIC & FUNDAMENTALS (16 examples across 4 categories)
//   02 // ADVANCED & STDLIB    (25 examples across 4 categories)
//   03 // MACROS & DSLS        (24 examples across 4 categories)
//   04 // WHOLE PROGRAMS       (21 examples across 4 categories)
// =============================================================================

export const EXAMPLE_TIERS = [
  {
    id: 'basic',
    code: '01',
    shortLabel: 'BASIC',
    label: 'Basic & Fundamentals',
    icon: 'sparkles',
    desc: 'Approachable, single-concept starters covering Crystal syntax, functions, collections, classes, structs, and everyday files/JSON.',
  },
  {
    id: 'advanced',
    code: '02',
    shortLabel: 'ADVANCED',
    label: 'Advanced & Stdlib',
    icon: 'shield-halved',
    desc: 'Deep dives into union flow-typing, algebraic generics, cooperative fibers, stdlib modules, serialization, and low-level C ABI.',
  },
  {
    id: 'macros_dsl',
    code: '03',
    shortLabel: 'MACROS & DSL',
    label: 'Macros & DSLs',
    icon: 'wand-magic-sparkles',
    desc: 'Compile-time metaprogramming, hygienic AST rewriting, multi-level macro nesting, Lapis engine DSLs, dual-paradigm FSMs, and custom builders.',
  },
  {
    id: 'programs',
    code: '04',
    shortLabel: 'PROGRAMS',
    label: 'Whole Programs & Apps',
    icon: 'rocket',
    desc: 'Complete multi-file applications, Raylib 2D/3D WebGL2 framebuffer apps, playable DOOM (doo-cr), Lapis combat engines, VMs, servers, and TUIs.',
  },
];

export const EXAMPLE_CATEGORIES = [
  // --- 01 // BASIC & FUNDAMENTALS (4 categories) ---
  {
    id: 'basic_syntax',
    tier: 'basic',
    label: 'Syntax, Literals & Control Flow',
    shortLabel: 'Syntax & Control',
    icon: 'sparkles',
    desc: 'Hello Crystal, typed literals, tuples, pattern matching, loops, ranges, nil truthiness, and Unicode strings.',
  },
  {
    id: 'basic_functions',
    tier: 'basic',
    label: 'Methods, Blocks & Procs',
    shortLabel: 'Methods & Blocks',
    icon: 'code',
    desc: 'Method overloading, named arguments, splats, inline yielding blocks, first-class Procs, and tuple destructuring.',
  },
  {
    id: 'basic_collections',
    tier: 'basic',
    label: 'Arrays, Hashes, Sets & Iterators',
    shortLabel: 'Collections',
    icon: 'list',
    desc: 'Everyday Array/Hash/Set operations, Enumerable transforms, sorting/grouping/tally, and lazy infinite Iterators.',
  },
  {
    id: 'basic_oop',
    tier: 'basic',
    label: 'Classes, Structs, Enums & Files',
    shortLabel: 'Classes & Structs',
    icon: 'gem',
    desc: 'Classes & properties, stack-allocated value structs, enums, mixin modules, and everyday file + JSON I/O.',
  },

  // --- 02 // ADVANCED & STDLIB (4 categories) ---
  {
    id: 'adv_types',
    tier: 'advanced',
    label: 'Type System, Generics & Safety',
    shortLabel: 'Types & Generics',
    icon: 'shield-halved',
    desc: 'Compile-time union narrowing, algebraic generics, bitwise @[Flags] enums, delegation, phantom units, and Wasm EH.',
  },
  {
    id: 'adv_concurrency',
    tier: 'advanced',
    label: 'Concurrency, Fibers & Channels',
    shortLabel: 'Concurrency',
    icon: 'bolt',
    desc: 'Cooperative spawn fibers, Channel select/timeout, WaitGroup/Mutex/Atomic, stateful Actors, and Sync::RWLock Pub/Sub.',
  },
  {
    id: 'adv_stdlib',
    tier: 'advanced',
    label: 'Standard Library, Formats & Testing',
    shortLabel: 'Standard Library',
    icon: 'box-archive',
    desc: 'JSON & YAML Serializable, PCRE2 Regex, CSV, Gzip/Zip, Digests/UUID/URI, Time/Complex/Log, INI/PrettyPrint, SemVer, CLI & Spec.',
  },
  {
    id: 'adv_lowlevel',
    tier: 'advanced',
    label: 'Low-Level Memory, Intrinsics & C ABI',
    shortLabel: 'Low-Level & C ABI',
    icon: 'microchip',
    desc: 'Raw Pointers, Bytes/Slices, StaticArray, IO::ByteFormat, LLVM bit intrinsics, LibC qsort callbacks, and Box(T) trampolines.',
  },

  // --- 03 // MACROS & DSLS (4 categories) ---
  {
    id: 'dsl_fundamentals',
    tier: 'macros_dsl',
    label: 'Macro Fundamentals, Hygiene & Hooks',
    shortLabel: 'Macro Fundamentals',
    icon: 'wand-magic-sparkles',
    desc: 'Hygienic %temp variables, AST node kinds, @[Annotations] reflection, inherited/method_missing/finished hooks, ECR, and Crystal::Parser.',
  },
  {
    id: 'dsl_nesting',
    tier: 'macros_dsl',
    label: 'Macro Nesting, AST Rewriting & Codegen',
    shortLabel: 'Macro Nesting & AST',
    icon: 'code',
    desc: '3-level nested block macros, lexical prefix stacks, single-pass AST class rewriters, bitfield wire packets, memoize decorators, and SI unit algebra.',
  },
  {
    id: 'dsl_lapis',
    tier: 'macros_dsl',
    label: 'Lapis Engine Macro & DSL Architecture',
    shortLabel: 'Lapis Engine DSLs',
    icon: 'gem',
    desc: 'Real-world DSL patterns adapted from sol-vin/lapis: destructuring match, typed signal += operators, signal_bus nesting, onready/node_pool, FrameArena, and await_until.',
  },
  {
    id: 'dsl_builders_fsm',
    tier: 'macros_dsl',
    label: 'Real-World FSMs & Custom Builders',
    shortLabel: 'FSMs & Builders',
    icon: 'flask',
    desc: 'Transition-table FSMs, Lapis dual-paradigm unified fsm macro, hierarchical guarded HFSMs, Celestine domain builders, UI box-tree builders, and typed SQL builders.',
  },

  // --- 04 // WHOLE PROGRAMS & APPS (4 categories) ---
  {
    id: 'prog_apps',
    tier: 'programs',
    label: 'Complete Applications, VMs & Visuals',
    shortLabel: 'Apps & Compilers',
    icon: 'rocket',
    desc: 'Lapis tactical encounter simulator, bytecode compiler & VM, relational query engine, DAG build runner, 3D raycaster, ANSI Mandelbrot, and Markdown builder.',
  },
  {
    id: 'prog_servers',
    tier: 'programs',
    label: 'Networking & Virtual Servers',
    shortLabel: 'Virtual Servers',
    icon: 'globe',
    desc: 'Live HTTP + WebSocket server (:8080), dual TCP/UDP KV database (:9090/:9091), and full-stack REST/WebSocket/TCP/UDP microservices.',
  },
  {
    id: 'prog_tui',
    tier: 'programs',
    label: 'TUIs, Interactive PTY & Terminal Apps',
    shortLabel: 'TUIs & PTY Apps',
    icon: 'terminal',
    desc: 'Interactive Opal TEA TUI (sol-vin/opal shard), Conway Game of Life simulator, PTY engineering calculator, and STDIN stream analyzer.',
  },
  {
    id: 'prog_framebuffer',
    tier: 'programs',
    label: 'Raylib & Framebuffer Graphics',
    shortLabel: 'Framebuffer & Raylib',
    icon: 'sparkles',
    desc: 'Hardware-accelerated WebGL2 2D/3D graphics, drawing zoo, Raygui 5.0 + RAudio synth, GLSL ES shaders, and playable DOOM (D-Shwagginz/doo-cr).',
  },
];

export const EXAMPLES = [
  // ===========================================================================
  // TIER 01 // BASIC & FUNDAMENTALS — 1. SYNTAX, LITERALS & CONTROL FLOW (4)
  // ===========================================================================
  {
    id: 'tour',
    tier: 'basic',
    category: 'basic_syntax',
    label: 'Wavellite Tour (Colorize & Records)',
    summary: 'ANSI Colorize terminal styling, immutable records, blocks, and collection sorting.',
    tags: ['colorize', 'record', 'blocks', 'ansi'],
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
    tier: 'basic',
    category: 'basic_syntax',
    label: 'Literals, Tuples & Pattern Matching',
    summary: 'Typed numeric literals, Tuples, NamedTuples, Ranges, and multi-target case/when dispatch.',
    tags: ['tuples', 'namedtuple', 'case-when', 'ranges'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Typed numeric, binary, hex, symbol, Tuple & NamedTuple literals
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
           when {true, true}  then "warm-release (-O3)"
           when {true, false} then "warm-incremental"
           when {false, true} then "cold-release (-O3)"
           else                    "cold-debug"
           end
    puts "  {cached: #{cached}, release: #{release}} -> #{mode}"
  end
end
`,
    },
  },
  {
    id: 'control_loops_truthiness',
    tier: 'basic',
    category: 'basic_syntax',
    label: 'Loops, Ranges & Strict Truthiness',
    summary: 'Inclusive vs exclusive ranges, numeric step loops, while/until, and Crystal’s nil/false-only falsiness.',
    tags: ['loops', 'ranges', 'nil', 'control-flow'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Inclusive (..) vs Exclusive (...) ranges & stepped iteration
puts "Inclusive 1..5  : #{(1..5).to_a}"
puts "Exclusive 1...5 : #{(1...5).to_a}"

evens = [] of Int32
0.step(to: 14, by: 2) { |n| evens << n }
puts "0.step(to:14, 2): #{evens}"

# 2. while / until / next / break with Collatz sequence
n = 19
steps = [n]
until n == 1
  n = n.even? ? (n // 2) : (3 * n + 1)
  steps << n
end
puts "Collatz(19)     : #{steps.size - 1} steps -> peak=#{steps.max}"

# 3. In Crystal, ONLY 'false' and 'nil' are falsy (0 and "" are truthy!)
candidates = [0, "", "crystal", false, nil]
candidates.each do |val|
  state = val ? "TRUTHY" : "FALSY"
  puts "  #{val.inspect.ljust(10)} (#{typeof(val)}) => #{state}"
end

# 4. 'if var = expr' simultaneously checks non-nil and unwraps the variable
env = {"TARGET" => "wasm32", "OPT" => "-O3"}
if target = env["TARGET"]?
  puts "Unwrapped TARGET: #{target.upcase} (compile-time type=#{typeof(target)})"
end
`,
    },
  },
  {
    id: 'unicode_strings_graphemes',
    tier: 'basic',
    category: 'basic_syntax',
    label: 'Strings, Heredocs & Unicode Graphemes',
    summary: 'UTF-8 grapheme cluster segmentation, zero-alloc Char::Reader decoding, heredocs, and percent literals.',
    tags: ['strings', 'unicode', 'heredoc', 'Char::Reader'],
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
  // TIER 01 // BASIC & FUNDAMENTALS — 2. METHODS, BLOCKS & PROCS (4)
  // ===========================================================================
  {
    id: 'methods_procs_blocks',
    tier: 'basic',
    category: 'basic_functions',
    label: 'Method Overloading, Named Args & Splats',
    summary: 'Compile-time type/arity overloading, external/internal named args, single/double splats, and free vars.',
    tags: ['methods', 'overloading', 'splats', 'forall'],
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

# 3. Free type variables ('forall') on generic helper methods
def pair_swap(pair : {A, B}) : {B, A} forall A, B
  {pair[1], pair[0]}
end

swapped = pair_swap({"Mohs", 3.5})
puts "Swapped tuple: #{swapped.inspect} (type=#{typeof(swapped)})"
`,
    },
  },
  {
    id: 'blocks_yield_dsl',
    tier: 'basic',
    category: 'basic_functions',
    label: 'Inline Yielding Blocks & with...yield DSLs',
    summary: 'Zero-allocation inline blocks, short &.method forwarding, tap/try helpers, and scoped DSL builders.',
    tags: ['blocks', 'yield', 'DSL', 'inline'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Blocks in Crystal are inlined at compile time with zero heap closure allocation!
def benchmark_step(title : String, &)
  t0 = Time.instant
  result = yield
  elapsed_us = (Time.instant - t0).total_microseconds.round(2)
  puts "[#{title}] result=#{result} (#{elapsed_us} µs)"
end

benchmark_step("Sum of Cubes 1..200") do
  (1..200).sum { |x| x.to_i64 ** 3 }
end

# 2. Short block syntax (&.method) & fluent Object#tap
cleaned = ["  wavellite ", " CRYSTAL ", "  opal_tui "]
  .map(&.strip.downcase)
  .tap { |arr| puts "Intermediate count: #{arr.size}" }
  .sort

puts "Cleaned: #{cleaned}"

# 3. 'with ... yield' binds an implicit receiver for clean declarative DSLs
class HtmlBuilder
  getter io = IO::Memory.new

  def element(tag : String, **attrs, &)
    @io << '<' << tag
    attrs.each { |k, v| @io << ' ' << k << '=' << '"' << v << '"' }
    @io << '>'
    with self yield
    @io << "</" << tag << '>'
  end

  def text(content : String)
    @io << content
  end
end

html = HtmlBuilder.new
html.element("section", id: "hero") do
  element("h1") { text("Wavellite") }
  element("p", class: "lead") { text("Zero-overhead Crystal DSLs.") }
end
puts "Built HTML: #{html.io}"
`,
    },
  },
  {
    id: 'procs_closures_callbacks',
    tier: 'basic',
    category: 'basic_functions',
    label: 'First-Class Procs, Closures & Partial Application',
    summary: 'Proc literals (->), lexical closures, Proc#partial currying, method capture, and Proc#=== case matching.',
    tags: ['Proc', 'closures', 'functional', 'case-when'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. First-class Procs, arity inspection, and Proc#partial currying
multiply = ->(a : Int32, b : Int32) { a * b }
triple = multiply.partial(3)

puts "multiply.arity=#{multiply.arity}, closure?=#{multiply.closure?} -> triple[14]=#{triple[14]}"

# 2. Lexical closure capturing mutable state
def make_accumulator(initial : Int32) : Int32 -> Int32
  total = initial
  ->(delta : Int32) {
    total += delta
    total
  }
end

acc = make_accumulator(100)
puts "Closure state : #{[5, 15, 30].map { |d| acc.call(d) }} (closure?=#{acc.closure?})"

# 3. Capturing existing methods as Procs & function composition
sqrt_proc = ->Math.sqrt(Float64)
puts "Captured Math.sqrt: #{[9.0, 16.0, 49.0].map(&sqrt_proc)}"

# 4. Predicate Procs work directly in 'case / when' via Proc#===!
prime_small = ->(n : Int32) { n > 1 && (2...n).none? { |d| n % d == 0 } }
perfect_sq = ->(n : Int32) { r = Math.sqrt(n).to_i; r * r == n }

[4, 7, 9, 11, 12].each do |n|
  label = case n
          when prime_small then "prime"
          when perfect_sq  then "perfect square"
          else                  "composite"
          end
  puts "  #{n.to_s.rjust(2)} => #{label}"
end
`,
    },
  },
  {
    id: 'guard_clauses_tuples',
    tier: 'basic',
    category: 'basic_functions',
    label: 'Multiple Return Values, Destructuring & Guards',
    summary: 'Returning and unpacking Tuples, splat assignment, nilable ?/! conventions, and early guard clauses.',
    tags: ['tuples', 'destructuring', 'nil', 'methods'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Returning multiple strongly-typed values via Tuple destructuring
def min_max_mean(nums : Array(Float64)) : {Float64, Float64, Float64}?
  return nil if nums.empty?
  min_v, max_v = nums.minmax
  {min_v, max_v, (nums.sum / nums.size).round(3)}
end

readings = [3.5, 5.5, 7.0, 7.5, 8.0]
if stats = min_max_mean(readings)
  lo, hi, avg = stats
  puts "Readings -> min=#{lo}, max=#{hi}, mean=#{avg}"
end

# 2. Splat destructuring (head, *middle, tail)
first, *middle, last = [10, 20, 30, 40, 50]
puts "Destructured -> first=#{first}, middle=#{middle}, last=#{last}"

# 3. Crystal's '?' (boolean / nilable) vs '!' (raising / mutating) naming idiom
def parse_key_value?(line : String) : {String, String}?
  clean = line.strip
  return nil if clean.empty? || clean.starts_with?('#')
  key, sep, val = clean.partition('=')
  return nil if sep.empty? || key.strip.empty?
  {key.strip, val.strip}
end

raw_lines = ["# comment", "target = wasm32", "invalid_line", "opt = -O3"]
pairs = raw_lines.compact_map { |line| parse_key_value?(line) }.to_h
puts "Parsed config: #{pairs}"
`,
    },
  },

  // ===========================================================================
  // TIER 01 // BASIC & FUNDAMENTALS — 3. ARRAYS, HASHES, SETS & ITERATORS (4)
  // ===========================================================================
  {
    id: 'arrays_hashes_sets',
    tier: 'basic',
    category: 'basic_collections',
    label: 'Arrays, Hashes & Sets Everyday Cookbook',
    summary: 'Creating, indexing, merging, defaulting, and Performing Set algebra on Crystal’s core containers.',
    tags: ['Array', 'Hash', 'Set', 'collections'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Dynamic Arrays: slicing, negative indices, rotate, and binary Operators
gems = ["Wavellite", "Citrine", "Topaz", "Beryl"]
gems << "Tourmaline"
puts "Gems (#{gems.size})   : first=#{gems.first}, last=#{gems[-1]}, slice=#{gems[1..3]}"
puts "Rotated(1) : #{gems.rotate(1)}"

# 2. Hashes with default block memoization (Fibonacci memo table!)
fib = Hash(Int32, Int64).new do |h, n|
  h[n] = n <= 1 ? n.to_i64 : h[n - 1] + h[n - 2]
end
puts "Memo Fib   : fib[10]=#{fib[10]}, fib[35]=#{fib[35]} (cached keys=#{fib.size})"

# Safe Hash#dig? into nested structures
nested = {"server" => {"ports" => {"http" => 8080, "udp" => 9091}}}
puts "Hash#dig?  : http=#{nested.dig?("server", "ports", "http")}, missing=#{nested.dig?("server", "tls", "cert").inspect}"

# 3. Hash-backed Set(T) operations: union (|), intersection (&), difference (-), symmetric (^)
wasm_caps = Set{"llvm24", "lld", "asyncify", "memfs"}
host_caps = Set{"llvm24", "lld", "threads", "openssl"}
puts "Set Shared : #{(wasm_caps & host_caps).to_a.sort}"
puts "Wasm Only  : #{(wasm_caps - host_caps).to_a.sort}"
puts "Subset?    : #{Set{"llvm24", "memfs"}.subset_of?(wasm_caps)}"
`,
    },
  },
  {
    id: 'enumerable_transforms',
    tier: 'basic',
    category: 'basic_collections',
    label: 'Enumerable Transforms & Sliding Windows',
    summary: 'Chaining map, compact_map, flat_map, reduce, partition, each_cons, and each_slice.',
    tags: ['Enumerable', 'map', 'reduce', 'collections'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. compact_map filters nils & narrows the type from Array(Int32?) to Array(Int32)!
raw_inputs = ["42", "bad", "108", "", "256", "nan", "64"]
numbers = raw_inputs.compact_map(&.to_i?)
puts "compact_map : #{numbers} (type=#{typeof(numbers)})"

# 2. partition splits elements matching a predicate in a single pass
evens, odds = (1..10).partition(&.even?)
puts "partition   : evens=#{evens}, odds=#{odds}"

# 3. flat_map & reduce (horner polynomial evaluation: 2x^3 + 0x^2 - 3x + 7 at x=4)
coeffs = [2, 0, -3, 7]
poly_at_4 = coeffs.reduce(0) { |acc, c| acc * 4 + c }
puts "Horner(x=4) : 2(4³) - 3(4) + 7 = #{poly_at_4}"

# 4. Sliding windows (each_cons) & fixed batches (each_slice)
prices = [100.0, 104.5, 103.0, 109.5, 112.0, 108.0]
moving_avg_3 = prices.each_cons(3).map { |win| (win.sum / 3.0).round(2) }.to_a
puts "3-pt Moving : #{moving_avg_3}"

batches = (1..10).each_slice(4).to_a
puts "Batches(4)  : #{batches}"
`,
    },
  },
  {
    id: 'sorting_grouping_tally',
    tier: 'basic',
    category: 'basic_collections',
    label: 'Sorting, Grouping, Tally, Zip & Chunk',
    summary: 'Multi-key sort_by, frequency histograms via tally, group_by indexing, zip, and run-length chunking.',
    tags: ['sort_by', 'group_by', 'tally', 'collections'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `record Specimen, name : String, system : String, mohs : Float64

items = [
  Specimen.new("Topaz", "Orthorhombic", 8.0),
  Specimen.new("Citrine", "Trigonal", 7.0),
  Specimen.new("Wavellite", "Orthorhombic", 3.5),
  Specimen.new("Tourmaline", "Trigonal", 7.5),
  Specimen.new("Chrysoberyl", "Orthorhombic", 8.5),
]

# 1. Multi-key Tuple sort_by (alphabetical by system, then descending Mohs)
ranked = items.sort_by { |s| {s.system, -s.mohs} }
puts "Multi-Key Ranked:"
ranked.each { |s| puts "  #{s.system.ljust(13)} | Mohs #{s.mohs} | #{s.name}" }

# 2. group_by + transform_values
by_system = items.group_by(&.system).transform_values(&.map(&.name))
puts "\\nGrouped    : #{by_system}"

# 3. Frequency histogram with Enumerable#tally
tokens = %w[wasm crystal llvm wasm shards wasm crystal opal]
puts "Tally      : #{tokens.tally}"

# 4. Run-length encoding in 1 line with Enumerable#chunk
signal = "AAABBBCCCCAAADDDDE"
rle = signal.chars.chunk(&.itself).map { |ch, run| "#{run.size}#{ch}" }.join
puts "RLE Chunk  : #{signal} -> #{rle}"
`,
    },
  },
  {
    id: 'collections_iterators',
    tier: 'basic',
    category: 'basic_collections',
    label: 'Lazy Infinite Iterators, Deque & BitArray',
    summary: 'Allocation-free lazy Iterator chains over infinite ranges, O(1) ring Deque, and BitArray Sieve.',
    tags: ['Iterator', 'Deque', 'BitArray', 'lazy'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "bit_array"

# 1. Lazy infinite Iterator pipeline (computes first 6 palindromic squares > 100 without allocations)
palindromic_squares = (11..)
  .each
  .map { |n| {n, n.to_i64 * n.to_i64} }
  .select { |_, sq| s = sq.to_s; s == s.reverse }
  .first(6)
  .to_a

puts "Lazy Palindromic Squares:"
palindromic_squares.each { |n, sq| puts "  #{n}² = #{sq}" }

# 2. O(1) double-ended ring-buffer Deque
dq = Deque{"middle"}
dq.unshift("head")
dq.push("tail")
puts "\\nDeque      : #{dq.to_a.join(" <-> ")}"

# 3. Compact 1-bit-per-boolean BitArray Sieve of Eratosthenes
limit = 60
sieve = BitArray.new(limit + 1, true)
sieve[0] = sieve[1] = false
(2..Math.sqrt(limit).to_i).each do |p|
  next unless sieve[p]
  (p * p).step(to: limit, by: p) { |mult| sieve[mult] = false }
end
primes = (2..limit).select { |i| sieve[i] }
puts "Primes <=60: #{primes}"
`,
    },
  },

  // ===========================================================================
  // TIER 01 // BASIC & FUNDAMENTALS — 4. CLASSES, STRUCTS, ENUMS & FILES (4)
  // ===========================================================================
  {
    id: 'classes_inheritance_props',
    tier: 'basic',
    category: 'basic_oop',
    label: 'Classes, Properties, Constructors & super',
    summary: 'Reference classes, getter/property/getter? macros, class methods, inheritance, and custom to_s(io).',
    tags: ['class', 'inheritance', 'property', 'OOP'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `class BankAccount
  @@total_accounts = 0

  def self.total_accounts : Int32
    @@total_accounts
  end

  protected def self.record_open! : Nil
    @@total_accounts += 1
  end

  getter owner : String
  getter balance_cents : Int64
  property? frozen : Bool = false

  def initialize(@owner : String, @balance_cents : Int64 = 0_i64)
    BankAccount.record_open!
  end

  def deposit(cents : Int64) : self
    raise "Account frozen!" if @frozen
    @balance_cents += cents
    self
  end

  def to_s(io : IO) : Nil
    io << @owner << " ($" << (@balance_cents // 100) << '.' << (@balance_cents % 100).to_s.rjust(2, '0') << ')'
  end
end

class SavingsAccount < BankAccount
  getter apr_bps : Int32

  def initialize(owner : String, balance_cents : Int64, @apr_bps : Int32)
    super(owner, balance_cents)
  end

  def apply_annual_interest! : self
    interest = (@balance_cents * @apr_bps) // 10_000
    deposit(interest)
  end

  def to_s(io : IO) : Nil
    super(io)
    io << " [Savings " << (@apr_bps / 100.0) << "% APR]"
  end
end

checking = BankAccount.new("Ada", 150_00).deposit(49_95)
savings = SavingsAccount.new("Grace", 1_000_00, apr_bps: 450).apply_annual_interest!

puts "Total created: #{BankAccount.total_accounts}"
puts "  1) #{checking} (frozen?=#{checking.frozen?})"
puts "  2) #{savings}"
`,
    },
  },
  {
    id: 'classes_structs_inheritance',
    tier: 'basic',
    category: 'basic_oop',
    label: 'Value Structs, Abstract Classes & Operators',
    summary: 'Stack-allocated immutable value structs with Comparable operators alongside polymorphic abstract classes.',
    tags: ['struct', 'abstract-class', 'Comparable', 'operators'],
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

shapes : Array(Shape) = [Circle.new(3.0), Rectangle.new(4.0, 5.5)]
shapes.each { |s| puts "  #{s.describe}" }
`,
    },
  },
  {
    id: 'enums_and_mixins',
    tier: 'basic',
    category: 'basic_oop',
    label: 'Enums, Auto-Predicates & Mixin Modules',
    summary: 'Strongly-typed enums with auto-generated ? predicates, parsing, and shared module mixins (include/extend).',
    tags: ['enum', 'module', 'mixins', 'OOP'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Strongly-typed Enums automatically synthesize predicate methods (.orthorhombic?, etc.)
enum CrystalSystem
  Triclinic
  Monoclinic
  Orthorhombic
  Tetragonal
  Trigonal
  Hexagonal
  Isometric

  def symmetry_axes : String
    case self
    in .isometric?    then "a = b = c (90°)"
    in .orthorhombic? then "a ≠ b ≠ c (90°)"
    in .trigonal?, .hexagonal?
      "hexagonal family (120°)"
    in .tetragonal?   then "a = b ≠ c (90°)"
    in .monoclinic?   then "one oblique angle"
    in .triclinic?    then "a ≠ b ≠ c (all ≠ 90°)"
    end
  end
end

sys = CrystalSystem.parse("orthorhombic")
puts "Parsed Enum : #{sys} (value=#{sys.value}, orthorhombic?=#{sys.orthorhombic?}) -> #{sys.symmetry_axes}"

# 2. Mixin Modules: 'include' adds instance methods, 'extend' adds class/singleton methods
module Timestamped
  def format_tag(label : String) : String
    "[#{self.class.name}] #{label}"
  end
end

module Identifiable
  macro extended
    @@counter = 0
  end

  def next_id : String
    @@counter += 1
    "ID-#{@@counter.to_s.rjust(4, '0')}"
  end
end

class BuildArtifact
  include Timestamped
  extend Identifiable

  getter id : String

  def initialize(@name : String)
    @id = BuildArtifact.next_id
  end

  def summary : String
    format_tag("#{@id} -> #{@name}")
  end
end

puts BuildArtifact.new("user_program.wasm").summary
puts BuildArtifact.new("web_link_kit.zip").summary
`,
    },
  },
  {
    id: 'basic_files_json',
    tier: 'basic',
    category: 'basic_oop',
    label: 'Everyday File I/O, Dir.glob & JSON (Multi-File)',
    summary: 'Reads and writes workspace files in the virtual filesystem, globs directories, and parses dynamic JSON.',
    tags: ['File', 'JSON', 'Dir', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "json"

# 1. Inspect mounted workspace files in the WebAssembly virtual filesystem
puts "Workspace files: #{Dir.glob("*").sort}"

# 2. Parse dynamic JSON with JSON.parse
data = JSON.parse(File.read("catalog.json"))
puts "Catalog title  : #{data["collection"].as_s}"

items = data["specimens"].as_a
hardest = items.max_by { |item| item["mohs"].as_f }
puts "Hardest sample : #{hardest["name"].as_s} (Mohs #{hardest["mohs"].as_f})"

# 3. Write a derived report file & verify roundtrip
Dir.mkdir_p("out")
report_path = "out/summary.txt"
File.open(report_path, "w") do |f|
  items.each do |item|
    f.puts "- #{item["name"].as_s}: Mohs #{item["mohs"].as_f}"
  end
end

puts "\\nWritten #{report_path} (#{File.size(report_path)} bytes):"
puts File.read(report_path)
`,
      'catalog.json': `{
  "collection": "Wavellite Starter Minerals",
  "specimens": [
    { "name": "Wavellite", "mohs": 3.5 },
    { "name": "Lapis Lazuli", "mohs": 5.5 },
    { "name": "Quartz", "mohs": 7.0 },
    { "name": "Corundum", "mohs": 9.0 }
  ]
}
`,
    },
  },

  // ===========================================================================
  // TIER 02 // ADVANCED & STDLIB — 5. TYPE SYSTEM, GENERICS & SAFETY (6)
  // ===========================================================================
  {
    id: 'union_nil_safety',
    tier: 'advanced',
    category: 'adv_types',
    label: 'Union Types, Nil Safety & Flow Typing',
    summary: 'Compile-time union narrowing via if-assignment, is_a?, responds_to?, and nil-safe chaining.',
    tags: ['union-types', 'nil-safety', 'flow-typing', 'typeof'],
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
    id: 'generics_advanced',
    tier: 'advanced',
    category: 'adv_types',
    label: 'Algebraic Result(T, E) & Generic LRU(K, V)',
    summary: 'Generic Result(T, E) monadic chaining (forall U) and an Enumerable(T) bounded LRU cache.',
    tags: ['generics', 'Enumerable', 'forall', 'Result'],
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
    id: 'modules_enums_aliases',
    tier: 'advanced',
    category: 'adv_types',
    label: 'Bitwise @[Flags] Enums & Recursive Aliases',
    summary: 'Mixins with included hooks, bitwise @[Flags] enums, exhaustive case/in, and recursive AST types.',
    tags: ['Flags', 'enum', 'exhaustive-in', 'recursive-alias'],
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
    id: 'delegation_visibility_hooks',
    tier: 'advanced',
    category: 'adv_types',
    label: 'Delegation, def_equals_and_hash & previous_def',
    summary: 'Forwards methods with delegate, synthesizes value equality/cloning, and wraps methods in-place via previous_def.',
    tags: ['delegate', 'previous_def', 'def_clone', 'OOP'],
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
  {
    id: 'phantom_units_overloads',
    tier: 'advanced',
    category: 'adv_types',
    label: 'Zero-Cost Phantom Unit Types & Metatype Dispatch',
    summary: 'Prevents dimensional unit bugs at compile time with 8-byte phantom generic structs and Class metatype overloads.',
    tags: ['generics', 'phantom-types', 'metatypes', 'zero-cost'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Zero-runtime-overhead phantom unit tags prevent adding Meters + Seconds at compile time!
module Unit
  struct Meters; end
  struct Seconds; end
  struct MetersPerSecond; end
end

struct Quantity(U)
  getter raw : Float64

  def initialize(@raw : Float64)
  end

  # Only quantities of the SAME phantom unit U can be added or subtracted!
  def +(other : Quantity(U)) : Quantity(U)
    Quantity(U).new(@raw + other.raw)
  end

  def *(scalar : Float64) : Quantity(U)
    Quantity(U).new(@raw * scalar)
  end
end

def velocity(dist : Quantity(Unit::Meters), time : Quantity(Unit::Seconds)) : Quantity(Unit::MetersPerSecond)
  Quantity(Unit::MetersPerSecond).new(dist.raw / time.raw)
end

d1 = Quantity(Unit::Meters).new(120.0)
d2 = Quantity(Unit::Meters).new(30.0)
t = Quantity(Unit::Seconds).new(12.5)
speed = velocity(d1 + d2, t)

puts "sizeof(Quantity(Meters)) == sizeof(Float64)? #{sizeof(Quantity(Unit::Meters)) == sizeof(Float64)} (#{sizeof(Quantity(Unit::Meters))} bytes)"
puts "Distance = #{(d1 + d2).raw} m, Time = #{t.raw} s -> Speed = #{speed.raw} m/s"

# Metatype (T.class) overload dispatch for type-directed decoding
def default_zero(type : Int32.class) : Int32; 0; end
def default_zero(type : Float64.class) : Float64; 0.0; end
def default_zero(type : String.class) : String; "<empty>"; end

puts "Metatype dispatch: Int32=#{default_zero(Int32)}, Float64=#{default_zero(Float64)}, String=#{default_zero(String)}"
`,
    },
  },
  {
    id: 'exceptions_wasm_eh',
    tier: 'advanced',
    category: 'adv_types',
    label: 'Exception Hierarchies (raise / rescue / ensure)',
    summary: 'Typed exception hierarchies, cause chaining, and deterministic ensure cleanup on native Wasm EH.',
    tags: ['exceptions', 'ensure', 'wasm-eh', 'safety'],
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

  // ===========================================================================
  // TIER 02 // ADVANCED & STDLIB — 6. CONCURRENCY, FIBERS & CHANNELS (4)
  // ===========================================================================
  {
    id: 'fibers_channels',
    tier: 'advanced',
    category: 'adv_concurrency',
    label: 'Cooperative Fibers, Channels & select',
    summary: 'Concurrent producer fibers communicating over typed Channels with select/timeout multiplexing.',
    tags: ['fibers', 'Channel', 'select', 'Asyncify'],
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
    tier: 'advanced',
    category: 'adv_concurrency',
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
    tier: 'advanced',
    category: 'adv_concurrency',
    label: 'Multi-Stage Channel Pipeline & Stateful Actor',
    summary: 'Streams work across closed Channels (receive?) into a lock-free message-passing Actor fiber.',
    tags: ['Actor', 'Channel', 'pipeline', 'fibers'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `record AddMetric, bucket : String, delta : Int64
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

spawn do
  categories = ["parse", "codegen", "link"]
  12.times do |i|
    jobs_ch.send({categories[i % 3], (i + 1) * 10})
  end
  jobs_ch.close
end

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
  {
    id: 'pubsub_rwlock_fibers',
    tier: 'advanced',
    category: 'adv_concurrency',
    label: 'Typed Pub/Sub Event Bus & Sync::RWLock',
    summary: 'Broadcasts typed events across subscriber Channels while protecting shared lookup tables with Sync::RWLock.',
    tags: ['Sync::RWLock', 'PubSub', 'Channel', 'fibers'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "sync/rw_lock"
require "wait_group"

record BuildEvent, topic : String, payload : String

class EventBus(T)
  @lock = Sync::RWLock.new
  @subscribers = [] of Channel(T)

  def subscribe(buffer : Int32 = 8) : Channel(T)
    ch = Channel(T).new(buffer)
    @lock.write { @subscribers << ch }
    ch
  end

  def publish(event : T) : Nil
    targets = @lock.read { @subscribers.dup }
    targets.each(&.send(event))
  end

  def close_all : Nil
    targets = @lock.write { @subscribers.dup.tap { @subscribers.clear } }
    targets.each(&.close)
  end
end

bus = EventBus(BuildEvent).new
sub_a = bus.subscribe
sub_b = bus.subscribe
logs = [] of String
log_mu = Mutex.new

WaitGroup.wait do |wg|
  [{"audit", sub_a}, {"metrics", sub_b}].each do |name, ch|
    wg.spawn do
      count = 0
      while ev = ch.receive?
        count += 1
      end
      log_mu.synchronize { logs << "Subscriber(#{name}) processed #{count} events" }
    end
  end

  wg.spawn do
    ["compile:start", "llvm:emit", "lld:link", "asyncify:done"].each do |step|
      bus.publish(BuildEvent.new("toolchain", step))
      Fiber.yield
    end
    bus.close_all
  end
end

logs.sort!.each { |line| puts line }
`,
    },
  },

  // ===========================================================================
  // TIER 02 // ADVANCED & STDLIB — 8. STANDARD LIBRARY, FORMATS & TESTING (11)
  // ===========================================================================
  {
    id: 'json_yaml_serializable',
    tier: 'advanced',
    category: 'adv_stdlib',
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
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'PCRE2 Named Regex & StringScanner Lexer',
    summary: 'PCRE2 named capture groups paired with StringScanner rule-based expression tokenization.',
    tags: ['Regex', 'StringScanner', 'JSON', 'lexer'],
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
  {"project": "wavellite", "version": "0.1.10", "target": "wasm32-unknown-emscripten"},
  {"project": "opal",      "version": "0.4.2",  "target": "wasm32-unknown-emscripten"},
  {"project": "carbon",    "version": "0.2.9",  "target": "native"}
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
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'CSV Parser/Builder & IO::MultiWriter',
    summary: 'Reads a virtual CSV dataset with named headers, computes aggregates, and streams via IO pipelines.',
    tags: ['CSV', 'IO', 'multi-file', 'data'],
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
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'Virtual FS, Gzip, Zip Archives & Checksums',
    summary: 'Reads workspace files from Emscripten MEMFS, builds Gzip and multi-entry Zip archives, and verifies SHA1/CRC32.',
    tags: ['Gzip', 'Zip', 'Digest', 'multi-file'],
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
    tier: 'advanced',
    category: 'adv_stdlib',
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
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'Time, Complex Numbers & Structured Log',
    summary: 'UTC Time arithmetic, Euler Complex roots of unity, and structured key-value Log formatting.',
    tags: ['Time', 'Complex', 'math', 'Log'],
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
    id: 'ini_prettyprint_path',
    tier: 'advanced',
    category: 'adv_stdlib',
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
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'HTML Escaping, MIME Registry & Binary Search',
    summary: 'Sanitizes untrusted HTML entities, queries and extends MIME media types, and runs O(log N) Array#bsearch.',
    tags: ['HTML', 'MIME', 'bsearch', 'algorithms'],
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

cube_root_42 = (0.0..10.0).bsearch { |x| x * x * x >= 42.0 }.not_nil!
puts "cbrt(42.0)     : #{cube_root_42.round(8)} (check^3=#{(cube_root_42 ** 3).round(6)})"
`,
    },
  },
  {
    id: 'semver_levenshtein_humanize',
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'SemanticVersion, Levenshtein, Humanize & StringPool',
    summary: 'SemVer 2.0 sorting, Levenshtein fuzzy typo suggestions, IEC/SI byte humanizing, and StringPool interning.',
    tags: ['SemanticVersion', 'Levenshtein', 'Humanize', 'StringPool'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "humanize"
require "levenshtein"
require "semantic_version"
require "string_pool"

# 1. SemanticVersion parsing & pre-release precedence ordering
raw_versions = ["1.20.0", "0.2.0-rc.1", "0.2.0", "0.1.10", "0.2.0-alpha.3"]
sorted_vers = raw_versions.map { |v| SemanticVersion.parse(v) }.sort
puts "SemVer Order : #{sorted_vers.map(&.to_s).join(" < ")}"

# 2. Levenshtein edit distance & CLI "did you mean?" typo finder
commands = %w[compile format shards network diagnostics palette]
["formta", "shrad", "netwrok"].each do |typo|
  best = Levenshtein.find(typo, commands, 3)
  dist = best ? Levenshtein.distance(typo, best) : -1
  puts "  Typo '#{typo.ljust(7)}' -> did you mean '#{best}'? (distance=#{dist})"
end

# 3. Human-readable numbers & IEC/JEDEC binary byte sizes
puts "Humanize SI  : #{1_482_900.humanize(precision: 3)} ops | #{123_456_789.format}"
puts "Humanize IEC : #{25_868_032.humanize_bytes} (compiler.wasm.gz)"

# 4. Memory-deduplicating StringPool interning
pool = StringPool.new
s1 = pool.get("wasm32-" + "emscripten")
s2 = pool.get(["wasm32", "emscripten"].join("-"))
puts "StringPool   : same_ptr?=#{s1.same?(s2)} (pool.size=#{pool.size})"
`,
    },
  },
  {
    id: 'cli_option_parser',
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'CLI OptionParser & ARGV Flags',
    summary: 'Parses pre-seeded command-line arguments (ARGV) from the Input / ARGV tab using OptionParser.',
    tags: ['OptionParser', 'ARGV', 'CLI', 'stdlib'],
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
    tier: 'advanced',
    category: 'adv_stdlib',
    label: 'Built-In Spec BDD Test Suite (require "spec")',
    summary: 'Runs Crystal’s standard BDD testing framework (describe / context / it / should) inside the browser.',
    tags: ['Spec', 'BDD', 'testing', 'ARGV'],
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

  // ===========================================================================
  // TIER 02 // ADVANCED & STDLIB — 9. LOW-LEVEL MEMORY, INTRINSICS & C ABI (4)
  // ===========================================================================
  {
    id: 'pointers_slices_byteformat',
    tier: 'advanced',
    category: 'adv_lowlevel',
    label: 'Pointers, Slices, StaticArray & IO::ByteFormat',
    summary: 'Zero-copy Bytes slicing, stack StaticArrays, binary packet framing, and Boehm GC heap telemetry.',
    tags: ['Pointer', 'Slice', 'StaticArray', 'IO::ByteFormat'],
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
    id: 'bitfields_wrapping_intrinsics',
    tier: 'advanced',
    category: 'adv_lowlevel',
    label: 'Bit Intrinsics, Wrapping Math & FNV-1a Bytes',
    summary: 'LLVM Wasm bit-manipulation intrinsics (popcount/clz/ctz/rotl/bswap), wrapping operators, and 64-bit FNV-1a.',
    tags: ['Intrinsics', 'popcount', 'wrapping-math', 'Slice'],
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
  {
    id: 'c_abi_extern_qsort',
    tier: 'advanced',
    category: 'adv_lowlevel',
    label: 'C ABI Interop (LibC qsort Callback & C Unions)',
    summary: 'Calls WebAssembly libc qsort with a Crystal function-pointer callback and inspects IEEE-754 float bits.',
    tags: ['C-ABI', 'Extern', 'Pointer', 'closures'],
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
    id: 'boxed_closures_ring_buffer',
    tier: 'advanced',
    category: 'adv_lowlevel',
    label: 'Box(T) Void* Trampolines & Pointer Ring Buffer',
    summary: 'Passes stateful Crystal closures across C Void* user_data trampolines via Box(T) and builds a Pointer(T) ring.',
    tags: ['Box', 'Pointer', 'C-ABI', 'generics'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Passing a stateful Crystal closure across a C-style (Void* user_data) callback ABI via Box.box / Box.unbox
alias CStepCallback = (Int32, Void*) -> Nil

def c_style_driver(steps : Int32, cb : CStepCallback, user_data : Void*) : Nil
  steps.times { |i| cb.call(i + 1, user_data) }
end

captured = [] of String
prefix = "tick"
user_closure = ->(step : Int32) { captured << "#{prefix}##{step * 10}"; nil }

# Pin boxed closure on stack variable so Boehm GC keeps it live across C calls
boxed_ptr = Box.box(user_closure)
trampoline : CStepCallback = ->(step : Int32, data : Void*) {
  fn = Box(typeof(user_closure)).unbox(data)
  fn.call(step)
}

c_style_driver(4, trampoline, boxed_ptr)
puts "Box(T) C Trampoline : #{captured.join(", ")}"

# 2. Power-of-two raw Pointer(T) SPSC ring buffer
class FastRing(T)
  getter size : Int32 = 0

  def initialize(power_of_two_cap : Int32)
    raise ArgumentError.new("Capacity must be power of two") unless power_of_two_cap.popcount == 1
    @cap = power_of_two_cap
    @mask = power_of_two_cap - 1
    @buf = Pointer(T).malloc(power_of_two_cap)
    @head = 0
    @tail = 0
  end

  def push(val : T) : Bool
    return false if @size == @cap
    @buf[@head & @mask] = val
    @head &+= 1
    @size += 1
    true
  end

  def shift? : T?
    return nil if @size == 0
    val = @buf[@tail & @mask]
    @tail &+= 1
    @size -= 1
    val
  end
end

ring = FastRing(Int32).new(4)
[10, 20, 30, 40, 50].each { |v| puts "  push(#{v}) -> ok=#{ring.push(v)}" }
drained = [] of Int32
while v = ring.shift?
  drained << v
end
puts "Drained FastRing(4) : #{drained}"
`,
    },
  },

  // ===========================================================================
  // TIER 03 // MACROS & DSLS — 9. MACRO FUNDAMENTALS, HYGIENE & HOOKS (6)
  // ===========================================================================
  {
    id: 'macro_hygiene_splats_ast',
    tier: 'macros_dsl',
    category: 'dsl_fundamentals',
    label: 'Macro Hygiene (%var), AST Node Kinds & Splat Forwarding',
    summary: 'Hygienic %temp gensyms, Call/TypeDeclaration AST inspection, power-assert expressions, and *args/**opts forwarding.',
    tags: ['macros', 'hygiene', 'AST', 'codegen'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# 1. Hygienic %temp gensym variables prevent shadowing outer or nested bindings
macro scoped_sum(seed, *terms)
  %acc = {{seed}}
  {% for t in terms %}
    %acc += {{t}}
  {% end %}
  %acc
end

acc = 9_999 # Never clobbered by %acc inside scoped_sum!
nested = scoped_sum(10, 20, scoped_sum(1, 2, 3, 4))
puts "Hygienic Gensym : nested=#{nested} | outer acc=#{acc}"

# 2. Power-Assert macro: inspects Call AST receiver, operator, and arguments
macro assert_rel!(expr)
  {% if expr.is_a?(Call) && expr.receiver && expr.args.size == 1 %}
    %lhs = {{expr.receiver}}
    %rhs = {{expr.args[0]}}
    %ok  = %lhs {{expr.name.id}} %rhs
    puts "  assert_rel!(#{{{expr.stringify}}}) -> lhs=#{ %lhs.inspect } {{expr.name.id}} rhs=#{ %rhs.inspect } => #{ %ok ? "PASS" : "FAIL" }"
    raise "Assertion failed: #{{{expr.stringify}}}" unless %ok
  {% else %}
    {% raise "assert_rel! expects a binary comparison Call node" %}
  {% end %}
end

mohs_wavellite = 3.5
mohs_topaz = 8.0
assert_rel!(mohs_wavellite < mohs_topaz)
assert_rel!((6 * 7) == 42)

# 3. Compile-time AST node classification (.class_name) & *args / **opts forwarding
macro classify_ast(*nodes)
  [
    {% for n in nodes %}
      "{{n.class_name.id}}(#{{{n.stringify}}})",
    {% end %}
  ]
end

macro traced_call(label, method_name, *args, **named)
  %res = {{method_name.id}}(
    {{args.splat}}{% if !args.empty? && !named.empty? %}, {% end %}{{named.double_splat}}
  )
  puts "Traced [#{{{label}}}] {{method_name.id}} -> #{%res}"
  %res
end

def format_mineral(name : String, mohs : Float64, *, system : String = "Orthorhombic", hydrated : Bool = true) : String
  "#{name} [#{system}, Mohs #{mohs}, hydrated=#{hydrated}]"
end

puts "AST Node Kinds  : #{classify_ast(42, "opal", x : Int32, Math.sqrt(9.0), {:ok, 1}).join(" | ")}"
traced_call("mineral-spec", format_mineral, "Wavellite", 3.5, system: "Orthorhombic", hydrated: true)
`,
    },
  },
  {
    id: 'annotations_hooks',
    tier: 'macros_dsl',
    category: 'dsl_fundamentals',
    label: 'Custom @[Annotations] & Compile-Time Reflection',
    summary: 'Inspects @type.instance_vars and custom user annotations at compile time with zero runtime overhead.',
    tags: ['Annotations', 'reflection', 'macros', 'codegen'],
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
    id: 'macro_hooks_method_missing',
    tier: 'macros_dsl',
    category: 'dsl_fundamentals',
    label: 'Compile-Time Hooks (inherited & method_missing)',
    summary: 'Auto-registers plugin subclasses via macro inherited and compiles a type-checked finder DSL with method_missing.',
    tags: ['macros', 'method_missing', 'DSL', 'reflection'],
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
  {
    id: 'macro_finished_command_registry',
    tier: 'macros_dsl',
    category: 'dsl_fundamentals',
    label: 'Whole-Program macro finished RPC & CLI Dispatcher',
    summary: 'Uses macro finished after all types are parsed to synthesize a static zero-reflection RPC dispatch table.',
    tags: ['macros', 'Annotations', 'reflection', 'RPC'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `annotation RpcEndpoint
end

abstract class RpcService
  # Runs once AFTER every subclass and annotated method in the program has been parsed!
  macro finished
    def self.endpoints_manifest : Array(String)
      {% entries = [] of String %}
      {% for svc in @type.all_subclasses %}
        {% for m in svc.methods %}
          {% if ann = m.annotation(RpcEndpoint) %}
            {% entries << "#{ann[:name].id} -> #{svc.name}##{m.name} (#{ann[:desc].id})" %}
          {% end %}
        {% end %}
      {% end %}
      [
        {% for line in entries %}
          {{line}},
        {% end %}
      ] of String
    end

    def self.dispatch(endpoint : String, arg : String) : String
      case endpoint
      {% for svc in @type.all_subclasses %}
        {% for m in svc.methods %}
          {% if ann = m.annotation(RpcEndpoint) %}
            when {{ann[:name]}}
              {{svc.name}}.new.{{m.name.id}}(arg)
          {% end %}
        {% end %}
      {% end %}
      else
        "ERR_404: unknown RPC endpoint '#{endpoint}'"
      end
    end
  end
end

class MineralRpcService < RpcService
  @[RpcEndpoint(name: "mineral.lookup", desc: "Fetch crystal formula by specimen name")]
  def lookup(name : String) : String
    name.downcase == "wavellite" ? "Al3(PO4)2(OH,F)3.5H2O" : "Unknown(#{name})"
  end

  @[RpcEndpoint(name: "mineral.hardness", desc: "Classify Mohs scratch tier")]
  def hardness(mohs_str : String) : String
    val = mohs_str.to_f64? || 0.0
    val >= 7.0 ? "Gemstone-Hard (#{val})" : "Collector-Soft (#{val})"
  end
end

class CompilerRpcService < RpcService
  @[RpcEndpoint(name: "wasm.target", desc: "Report active LLVM target triple")]
  def target_info(flag : String) : String
    "wasm32-unknown-emscripten [mode=#{flag}]"
  end
end

puts "=== Synthesized Whole-Program RPC Manifest (macro finished) ==="
RpcService.endpoints_manifest.each { |row| puts "  #{row}" }

puts "\\n=== Zero-Reflection Static Dispatch ==="
puts "1) #{RpcService.dispatch("mineral.lookup", "Wavellite")}"
puts "2) #{RpcService.dispatch("mineral.hardness", "8.0")}"
puts "3) #{RpcService.dispatch("wasm.target", "asyncify+pic")}"
puts "4) #{RpcService.dispatch("unknown.method", "")}"
`,
    },
  },
  {
    id: 'ecr_templates',
    tier: 'macros_dsl',
    category: 'dsl_fundamentals',
    label: 'Compile-Time ECR Templates (Multi-File)',
    summary: 'Embeds .ecr templates directly into compiled Crystal IO streaming methods at build time.',
    tags: ['ECR', 'templates', 'IO', 'multi-file'],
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
    tier: 'macros_dsl',
    category: 'dsl_fundamentals',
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

  // ===========================================================================
  // TIER 03 // MACROS & DSLS — 10. MACRO NESTING, AST REWRITING & CODEGEN (6)
  // ===========================================================================
  {
    id: 'lapis_nested_export_groups',
    tier: 'macros_dsl',
    category: 'dsl_nesting',
    label: '3-Level Nested Inspector Macros (Lapis export_group)',
    summary: 'Adapted from sol-vin/lapis: 3-level nested export_category -> export_group -> export_subgroup prefix composition.',
    tags: ['lapis', 'macro-nesting', 'DSL', 'AST'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Adapted from sol-vin/lapis (libgodot/macros/node_refs.cr & macros.cr):
# Demonstrates 3-level nested block macros using a lexical event-log stack so
# export_category -> export_group(prefix:) -> export_subgroup(prefix:) -> export_prop
# composes prefixes across arbitrary nesting depths at compile time!

record InspectorFieldMeta,
  category : String,
  group_path : String,
  field_name : String,
  type_name : String,
  default_expr : String

module LapisInspectorDSL
  macro included
    INSPECTOR_EVENTS = [] of ASTNode

    macro __push_scope(kind, label, prefix)
      \\{% INSPECTOR_EVENTS << [:push, kind, label, prefix] %}
    end

    macro __pop_scope
      \\{% INSPECTOR_EVENTS << [:pop] %}
    end

    macro export_category(name, &block)
      __push_scope(:cat, \\{{name}}, "")
      \\{{block.body}}
      __pop_scope
    end

    macro export_group(name, prefix = "", &block)
      __push_scope(:grp, \\{{name}}, \\{{prefix}})
      \\{{block.body}}
      __pop_scope
    end

    macro export_subgroup(name, prefix = "", &block)
      __push_scope(:sub, \\{{name}}, \\{{prefix}})
      \\{{block.body}}
      __pop_scope
    end

    macro export_prop(decl)
      \\{% if decl.is_a?(TypeDeclaration) %}
        \\{% INSPECTOR_EVENTS << [:prop, decl.var, decl.type, decl.value] %}
      \\{% else %}
        \\{% raise "export_prop expects 'name : Type = default'" %}
      \\{% end %}
    end

    macro finalize_inspector!
      \\{% cat_stack = ["General"] %}
      \\{% grp_stack = [] of String %}
      \\{% pfx_stack = [] of String %}
      \\{% fields = [] of ASTNode %}

      \\{% for ev in INSPECTOR_EVENTS %}
        \\{% if ev[0] == :push %}
          \\{% if ev[1] == :cat %}
            \\{% cat_stack = cat_stack + [ev[2]] %}
            \\{% grp_stack = grp_stack + [""] %}
            \\{% pfx_stack = pfx_stack + [""] %}
          \\{% else %}
            \\{% cat_stack = cat_stack + [cat_stack.last] %}
            \\{% grp_stack = grp_stack + [ev[2]] %}
            \\{% pfx_stack = pfx_stack + [ev[3]] %}
          \\{% end %}
        \\{% elsif ev[0] == :pop %}
          \\{% next_cat = [] of String %}
          \\{% next_grp = [] of String %}
          \\{% next_pfx = [] of String %}
          \\{% for i in (0...(cat_stack.size - 1)) %}
            \\{% next_cat << cat_stack[i] %}
          \\{% end %}
          \\{% for i in (0...(grp_stack.size - 1)) %}
            \\{% next_grp << grp_stack[i] %}
            \\{% next_pfx << pfx_stack[i] %}
          \\{% end %}
          \\{% cat_stack = next_cat %}
          \\{% grp_stack = next_grp %}
          \\{% pfx_stack = next_pfx %}
        \\{% elsif ev[0] == :prop %}
          \\{% full_prefix = pfx_stack.join("") %}
          \\{% visible_groups = grp_stack.reject(&.empty?).join(" / ") %}
          \\{% full_name = "#{full_prefix.id}#{ev[1].id}" %}
          \\{% fields << [cat_stack.last, visible_groups, full_name, ev[2], ev[3]] %}
        \\{% end %}
      \\{% end %}

      \\{% for f in fields %}
        property \\{{f[2].id}} : \\{{f[3]}} = \\{{f[4]}}
      \\{% end %}

      def self.inspector_schema : Array(InspectorFieldMeta)
        [
          \\{% for f in fields %}
            InspectorFieldMeta.new(\\{{f[0]}}, \\{{f[1]}}, \\{{f[2]}}, \\{{f[3].stringify}}, \\{{f[4].stringify}}),
          \\{% end %}
        ]
      end
    end
  end
end

class StarfighterRig
  include LapisInspectorDSL

  export_category "Propulsion" do
    export_group "Thruster", prefix: "thr_" do
      export_prop thrust_kn : Float64 = 480.0

      export_subgroup "Afterburner", prefix: "ab_" do
        export_prop boost_ratio : Float64 = 1.85
        export_prop max_temp_k : Int32 = 2150
      end
    end
  end

  export_category "Defense" do
    export_group "Shield", prefix: "shd_" do
      export_prop capacity_mj : Float64 = 920.0
    end
  end

  finalize_inspector!
end

rig = StarfighterRig.new
rig.thr_ab_boost_ratio = 2.10

puts "=== Synthesized 3-Level Nested Inspector Schema ==="
StarfighterRig.inspector_schema.each do |m|
  puts "  [#{m.category} :: #{m.group_path}] @#{m.field_name} : #{m.type_name} (default=#{m.default_expr})"
end
puts "\\nRuntime Access : thrust=#{rig.thr_thrust_kn} kN | boost=#{rig.thr_ab_boost_ratio}x | shield=#{rig.shd_capacity_mj} MJ"
`,
    },
  },
  {
    id: 'lapis_class_rewriter_node',
    tier: 'macros_dsl',
    category: 'dsl_nesting',
    label: 'Single-Pass AST Class Rewriter (Lapis node Macro)',
    summary: 'Adapted from sol-vin/lapis: component Name < Base walks the class body AST to wire groups, exports, and lifecycle hooks.',
    tags: ['lapis', 'AST', 'macros', 'DSL'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Adapted from sol-vin/lapis (libgodot/macros.cr 'node Name < Base do'):
# Parses 'Name < Parent' header syntax, walks block.body in a single AST pass to
# extract declarative 'group', 'export', and lifecycle methods (_ready / _process),
# and auto-registers metadata in ComponentRegistry!

class ComponentBase
  getter name : String
  getter groups = Set(String).new

  def initialize(@name : String = self.class.name)
  end

  def _init_component : Nil; end
  def _ready : Nil; end
  def _process(dt : Float64) : Nil; end
end

module ComponentRegistry
  record Entry,
    class_name : String,
    parent_name : String,
    groups : Array(String),
    exports : Array(String),
    has_ready : Bool,
    has_process : Bool

  class_getter entries = [] of Entry
end

macro component(header, &block)
  {%
    if header.is_a?(Call) && header.name.stringify == "<"
      cls_name = header.receiver
      parent_name = header.args[0]
    else
      cls_name = header
      parent_name = "ComponentBase".id
    end

    stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body]
    declared_groups = [] of ASTNode
    declared_exports = [] of ASTNode
    passthrough_stmts = [] of ASTNode
    has_ready = false
    has_process = false
  %}
  {% for stmt in stmts %}
    {% if stmt.is_a?(Call) && !stmt.receiver && stmt.name.stringify == "group" %}
      {% for g in stmt.args %}
        {% declared_groups << g %}
      {% end %}
    {% elsif stmt.is_a?(Call) && !stmt.receiver && stmt.name.stringify == "export" %}
      {% declared_exports << stmt.args[0] %}
    {% else %}
      {% if stmt.is_a?(Def) %}
        {% has_ready = true if stmt.name.stringify == "_ready" %}
        {% has_process = true if stmt.name.stringify == "_process" %}
      {% end %}
      {% passthrough_stmts << stmt %}
    {% end %}
  {% end %}

  class {{cls_name}} < {{parent_name}}
    {% for exp in declared_exports %}
      {% if exp.is_a?(TypeDeclaration) %}
        property {{exp.var.id}} : {{exp.type}} = {{exp.value}}
      {% end %}
    {% end %}

    def _init_component : Nil
      super
      {% for g in declared_groups %}
        @groups << {{g}}
      {% end %}
    end

    {% for s in passthrough_stmts %}
      {{s}}
    {% end %}
  end

  ComponentRegistry.entries << ComponentRegistry::Entry.new(
    class_name: {{cls_name.stringify}},
    parent_name: {{parent_name.stringify}},
    groups: [{% for g in declared_groups %}{{g}},{% end %}] of String,
    exports: [
      {% for exp in declared_exports %}
        {% if exp.is_a?(TypeDeclaration) %}
          "{{exp.var.id}} : {{exp.type.id}} = {{exp.value.id}}",
        {% end %}
      {% end %}
    ] of String,
    has_ready: {{has_ready}},
    has_process: {{has_process}}
  )
end

component DefenseTurret < ComponentBase do
  group "turrets", "interactable", "armored"
  export fire_rate_hz : Float64 = 4.0
  export energy_pool : Float64 = 100.0

  getter shots_fired : Int32 = 0

  def _ready : Nil
    puts "  [#{name}] _ready -> groups=#{groups.to_a} fire_rate=#{fire_rate_hz}Hz"
  end

  def _process(dt : Float64) : Nil
    shots = (fire_rate_hz * dt).to_i
    @shots_fired += shots
    @energy_pool -= shots * 6.5
  end
end

puts "=== ComponentRegistry Metadata ==="
ComponentRegistry.entries.each do |e|
  puts "  #{e.class_name} < #{e.parent_name} | groups=#{e.groups} | exports=#{e.exports} | hooks={ready:#{e.has_ready}, process:#{e.has_process}}"
end

turret = DefenseTurret.new("Bastion-Alpha")
turret._init_component
turret._ready
turret._process(0.5)
turret._process(0.5)
puts "  [#{turret.name}] after 1.0s -> shots_fired=#{turret.shots_fired}, energy=#{turret.energy_pool}"
`,
    },
  },
  {
    id: 'nested_http_router_dsl',
    tier: 'macros_dsl',
    category: 'dsl_nesting',
    label: 'Nested Route Namespace Macro DSL (Compile-Time Router)',
    summary: 'Compiles nested namespace("/api") { namespace("/v1") { get ... } } blocks into zero-regex segment matchers.',
    tags: ['macro-nesting', 'DSL', 'router', 'HTTP'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `record RouteRequest, method : String, path : String, body : String = ""
record RouteResponse, status : Int32, payload : String

module CompiledRouterDSL
  macro included
    ROUTE_EVENTS = [] of ASTNode

    macro __push_ns(prefix)
      \\{% ROUTE_EVENTS << [:push, prefix] %}
    end

    macro __pop_ns
      \\{% ROUTE_EVENTS << [:pop] %}
    end

    macro namespace(prefix, &block)
      __push_ns(\\{{prefix}})
      \\{{block.body}}
      __pop_ns
    end

    macro get(path, &handler)
      \\{% ROUTE_EVENTS << [:route, "GET", path, handler] %}
    end

    macro post(path, &handler)
      \\{% ROUTE_EVENTS << [:route, "POST", path, handler] %}
    end

    macro compile_router!
      \\{% ns_stack = [] of String %}
      \\{% compiled_routes = [] of ASTNode %}

      \\{% for ev in ROUTE_EVENTS %}
        \\{% if ev[0] == :push %}
          \\{% ns_stack = ns_stack + [ev[1]] %}
        \\{% elsif ev[0] == :pop %}
          \\{% next_ns = [] of String %}
          \\{% for i in (0...(ns_stack.size - 1)) %}
            \\{% next_ns << ns_stack[i] %}
          \\{% end %}
          \\{% ns_stack = next_ns %}
        \\{% elsif ev[0] == :route %}
          \\{% full_path = ns_stack.join("") + ev[2] %}
          \\{% segs = full_path.split("/").reject(&.empty?) %}
          \\{% compiled_routes << [ev[1], full_path, segs, ev[3]] %}
        \\{% end %}
      \\{% end %}

      def self.routes_table : Array(String)
        [
          \\{% for r in compiled_routes %}
            "\\{{r[0].id}} \\{{r[1].id}}",
          \\{% end %}
        ]
      end

      def self.call(incoming_req : RouteRequest) : RouteResponse
        parts = incoming_req.path.split('/').reject(&.empty?)
        \\{% for r in compiled_routes %}
          \\{% segs = r[2] %}
          \\{% blk = r[3] %}
          if incoming_req.method == \\{{r[0]}} && parts.size == \\{{segs.size}}
            %matched = true
            %params = {} of String => String
            \\{% for seg, idx in segs %}
              \\{% if seg.starts_with?(":") %}
                %params[\\{{seg[1..-1]}}] = parts[\\{{idx}}]
              \\{% else %}
                %matched = false unless parts[\\{{idx}}] == \\{{seg}}
              \\{% end %}
            \\{% end %}
            if %matched
              \\{{blk.args[0].id}} = incoming_req
              \\{{blk.args[1].id}} = %params
              return RouteResponse.new(200, begin
                \\{{blk.body}}
              end)
            end
          end
        \\{% end %}
        RouteResponse.new(404, "Not Found: #{incoming_req.method} #{incoming_req.path}")
      end
    end
  end
end

class MineralApiGateway
  include CompiledRouterDSL

  get "/health" do |_req, _params|
    "OK // Wavellite Gateway"
  end

  namespace "/api" do
    namespace "/v1" do
      get "/minerals/:id" do |_req, params|
        "Specimen##{params["id"]} => Wavellite"
      end

      namespace "/assays" do
        post "/:mineral/:slot" do |req, params|
          "Stored assay #{params["mineral"]}[slot=#{params["slot"]}] body=#{req.body}"
        end
      end
    end
  end

  compile_router!
end

puts "=== Compile-Time Flattened Route Table ==="
MineralApiGateway.routes_table.each { |r| puts "  #{r}" }

puts "\\n=== Zero-Regex Segment Dispatch ==="
[
  RouteRequest.new("GET", "/health"),
  RouteRequest.new("GET", "/api/v1/minerals/42"),
  RouteRequest.new("POST", "/api/v1/assays/wavellite/A3", "mohs=3.5"),
  RouteRequest.new("GET", "/api/v1/unknown"),
].each do |req|
  res = MineralApiGateway.call(req)
  puts "  [#{res.status}] #{req.method} #{req.path} -> #{res.payload}"
end
`,
    },
  },
  {
    id: 'recursive_bitfield_packet_macro',
    tier: 'macros_dsl',
    category: 'dsl_nesting',
    label: 'Special-Purpose Bitfield & Wire-Frame Macro Generator',
    summary: 'Computes bit offsets and masks at compile time, enforces bit-width invariants, and generates zero-copy codecs.',
    tags: ['macros', 'bitfields', 'binary', 'codegen'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Special-purpose systems macro: compiles a declarative bit-level wire header
# into shift/mask getters, immutable functional updaters, and big-endian codecs.
macro def_bitpacket(name, total_bits, &block)
  {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
  {% cursor = 0 %}
  {% layout = [] of ASTNode %}
  {% for s in stmts %}
    {% if s.is_a?(Call) && s.name.stringify == "bits" %}
      {% fname = s.args[0] %}
      {% width = s.args[1] %}
      {% layout << [fname, cursor, width] %}
      {% cursor = cursor + width %}
    {% end %}
  {% end %}
  {% if cursor != total_bits %}
    {% raise "Bitpacket #{name} declared #{cursor} bits, expected exactly #{total_bits} bits!" %}
  {% end %}

  struct {{name}}
    getter raw : UInt32

    def initialize(@raw : UInt32 = 0_u32)
    end

    {% for item in layout %}
      {% fname = item[0].id %}
      {% shift = item[1] %}
      {% width = item[2] %}
      {% mask = (1 << width) - 1 %}

      {% if width == 1 %}
        def {{fname}}? : Bool
          ((@raw >> {{shift}}) & 1_u32) == 1_u32
        end

        def with_{{fname}}(flag : Bool) : {{name}}
          bit = 1_u32 << {{shift}}
          {{name}}.new(flag ? (@raw | bit) : (@raw & ~bit))
        end
      {% else %}
        def {{fname}} : UInt32
          (@raw >> {{shift}}) & {{mask}}_u32
        end

        def with_{{fname}}(val : Int) : {{name}}
          raise ArgumentError.new("{{fname}} out of {{width}}-bit range") if val < 0 || val > {{mask}}
          cleared = @raw & ~({{mask}}_u32 << {{shift}})
          {{name}}.new(cleared | ((val.to_u32 & {{mask}}_u32) << {{shift}}))
        end
      {% end %}
    {% end %}

    def to_network_bytes : Bytes
      buf = Bytes.new(4)
      IO::ByteFormat::BigEndian.encode(@raw, buf)
      buf
    end

    def self.from_network_bytes(bytes : Bytes) : {{name}}
      new(IO::ByteFormat::BigEndian.decode(UInt32, bytes))
    end

    def self.diagram : String
      {% parts = layout.map { |it| "#{it[0].id}[#{it[1]}..#{it[1] + it[2] - 1}](#{it[2]}b)" } %}
      {{ parts.join(" | ") }}
    end
  end
end

def_bitpacket(TelemetryFrameHeader, 32) do
  bits :urgent, 1
  bits :encrypted, 1
  bits :version, 3
  bits :channel, 5
  bits :sequence_id, 12
  bits :crc10, 10
end

pkt = TelemetryFrameHeader.new
  .with_urgent(true)
  .with_encrypted(false)
  .with_version(4)
  .with_channel(19)
  .with_sequence_id(2741)
  .with_crc10(0x2A7)

wire = pkt.to_network_bytes
decoded = TelemetryFrameHeader.from_network_bytes(wire)

puts "Bit Layout (32b) : #{TelemetryFrameHeader.diagram}"
puts "Encoded Hex      : 0x#{pkt.raw.to_s(16, upcase: true).rjust(8, '0')} -> wire=[#{wire.hexstring}]"
puts "Decoded Fields   : urgent=#{decoded.urgent?} encrypted=#{decoded.encrypted?} v=#{decoded.version} ch=#{decoded.channel} seq=#{decoded.sequence_id} crc=0x#{decoded.crc10.to_s(16, upcase: true)}"
`,
    },
  },
  {
    id: 'macro_memoize_decorator',
    tier: 'macros_dsl',
    category: 'dsl_nesting',
    label: 'Method-Rewriting Decorator Macros (memoize def)',
    summary: 'Wraps Def AST nodes at compile time with strongly-typed Tuple-keyed memoization caches and hit/miss metrics.',
    tags: ['macros', 'Def', 'AST', 'memoization'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `module Memoizable
  # Accepts an entire 'def ... end' AST node and rewrites it into an uncached
  # implementation plus a Tuple-keyed cache wrapper with hit/miss counters!
  macro memoize(method_def)
    {% unless method_def.is_a?(Def) %}
      {% raise "memoize expects a 'def' declaration" %}
    {% end %}
    {% unless method_def.return_type %}
      {% raise "memoize requires an explicit return type on '#{method_def.name}'" %}
    {% end %}
    {%
      mname = method_def.name.id
      arg_names = method_def.args.map(&.name.id)
      arg_types = method_def.args.map do |a|
        raise "memoize requires typed arguments on '#{method_def.name}'" unless a.restriction
        a.restriction
      end
      ret_type = method_def.return_type
    %}

    @__cache_{{mname}} = Hash(Tuple({{arg_types.splat}}), {{ret_type}}).new
    getter {{mname}}_hits : Int32 = 0
    getter {{mname}}_misses : Int32 = 0

    private def __uncached_{{mname}}({{method_def.args.splat}}) : {{ret_type}}
      {{method_def.body}}
    end

    def {{mname}}({{method_def.args.splat}}) : {{ret_type}}
      %key = { {{arg_names.splat}} }
      if @__cache_{{mname}}.has_key?(%key)
        @{{mname}}_hits += 1
        return @__cache_{{mname}}[%key]
      end
      @{{mname}}_misses += 1
      %val = __uncached_{{mname}}({{arg_names.splat}})
      @__cache_{{mname}}[%key] = %val
      %val
    end
  end
end

class SequenceAligner
  include Memoizable

  memoize def edit_distance(a : String, b : String) : Int32
    return b.size if a.empty?
    return a.size if b.empty?
    cost = a[0] == b[0] ? 0 : 1
    Math.min(
      Math.min(
        edit_distance(a[1..], b) + 1,
        edit_distance(a, b[1..]) + 1
      ),
      edit_distance(a[1..], b[1..]) + cost
    )
  end

  memoize def lattice_paths(rows : Int32, cols : Int32) : Int64
    return 1_i64 if rows == 0 || cols == 0
    lattice_paths(rows - 1, cols) + lattice_paths(rows, cols - 1)
  end
end

solver = SequenceAligner.new
dist = solver.edit_distance("wavellite-wasm", "crystal-lapis")
paths = solver.lattice_paths(12, 12)

puts "Levenshtein('wavellite-wasm', 'crystal-lapis') = #{dist}"
puts "  cache stats -> hits=#{solver.edit_distance_hits}, misses=#{solver.edit_distance_misses}"
puts "Grid Lattice Paths (12x12)                     = #{paths}"
puts "  cache stats -> hits=#{solver.lattice_paths_hits}, misses=#{solver.lattice_paths_misses}"
`,
    },
  },
  {
    id: 'compile_time_dimensional_units_dsl',
    tier: 'macros_dsl',
    category: 'dsl_nesting',
    label: 'Nested Physical Units & Dimensional Algebra Macro DSL',
    summary: 'Nested unit_system macro cross-generating compile-time dimensional multiplication and division rules.',
    tags: ['macro-nesting', 'DSL', 'physics', 'types'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Outer macro 'unit_system' inspects nested 'unit' declarations and cross-generates
# type-safe dimensional '*' and '/' operators only for valid exponent triples!
macro unit_system(mod_name, &block)
  {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
  {% units = [] of ASTNode %}
  {% for s in stmts %}
    {% if s.is_a?(Call) && s.name.stringify == "unit" %}
      {% units << [s.args[0], s.args[1], s.args[2][0], s.args[2][1], s.args[2][2]] %}
    {% end %}
  {% end %}

  module {{mod_name}}
    {% for u in units %}
      struct {{u[0].id}}
        getter value : Float64
        def initialize(@value : Float64); end
        def +(other : {{u[0].id}}) : {{u[0].id}}; {{u[0].id}}.new(@value + other.value); end
        def -(other : {{u[0].id}}) : {{u[0].id}}; {{u[0].id}}.new(@value - other.value); end
        def to_s(io : IO) : Nil
          io << @value.round(3) << " " << {{u[1]}}
        end
      end
    {% end %}

    # Cross-generate valid dimensional products & quotients at compile time!
    {% for a in units %}
      {% for b in units %}
        {% for c in units %}
          {% if (a[2] + b[2] == c[2]) && (a[3] + b[3] == c[3]) && (a[4] + b[4] == c[4]) %}
            struct {{a[0].id}}
              def *(rhs : {{b[0].id}}) : {{c[0].id}}
                {{c[0].id}}.new(@value * rhs.value)
              end
            end
          {% end %}
          {% if (a[2] - b[2] == c[2]) && (a[3] - b[3] == c[3]) && (a[4] - b[4] == c[4]) %}
            struct {{a[0].id}}
              def /(rhs : {{b[0].id}}) : {{c[0].id}}
                {{c[0].id}}.new(@value / rhs.value)
              end
            end
          {% end %}
        {% end %}
      {% end %}
    {% end %}
  end
end

unit_system SI do
  #           Name,          Sym,   {kg, m,  s}
  unit        Kilogram,      "kg",  {1,  0,  0}
  unit        Meter,         "m",   {0,  1,  0}
  unit        Second,        "s",   {0,  0,  1}
  unit        Velocity,      "m/s", {0,  1, -1}
  unit        Acceleration,  "m/s²",{0,  1, -2}
  unit        Newton,        "N",   {1,  1, -2}
  unit        Joule,         "J",   {1,  2, -2}
  unit        Watt,          "W",   {1,  2, -3}
end

mass = SI::Kilogram.new(12.5)
dist = SI::Meter.new(48.0)
time = SI::Second.new(4.0)

vel   = dist / time
accel = vel / time
force = mass * accel
work  = force * dist
power = work / time

puts "Velocity     : #{vel}"
puts "Acceleration : #{accel}"
puts "Force (F=ma) : #{force}"
puts "Work  (W=Fd) : #{work}"
puts "Power (P=W/t): #{power} (compile-time verified type: #{typeof(power)})"
`,
    },
  },

  // ===========================================================================
  // TIER 03 // MACROS & DSLS — 11. LAPIS ENGINE MACRO & DSL ARCHITECTURE (6)
  // ===========================================================================
  {
    id: 'lapis_match_destructuring',
    tier: 'macros_dsl',
    category: 'dsl_lapis',
    label: 'Lapis Expression-Oriented match & Destructuring DSL',
    summary: 'Adapted from sol-vin/lapis (gd_extras/match.cr): array [head, .., tail] slicing, structural dict(...) captures, type narrowing, and if: guards.',
    tags: ['lapis', 'match', 'DSL', 'AST'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Adapted from sol-vin/lapis (src/lapis/gd_extras/match.cr):
# Compiles an expression-oriented 'match' block into chained 'if/elsif' branches
# supporting [first, .., last] range destructuring, structural dict(...) matching,
# typed union narrowing, and 'if:' guard clauses!

record BossAlert, boss : String, severity : Int32

alias PacketPayload = Array(Int32) | Hash(String, String) | BossAlert | String

macro match(target, &block)
  {% arms = [] of Tuple(ArrayLiteral, ASTNode, ASTNode) %}
  {% default_blk = nil %}
  {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
  {% for stmt in stmts %}
    {% if stmt.is_a?(Call) && !stmt.receiver %}
      {% cname = stmt.name.stringify %}
      {% if cname == "is" %}
        {% guard_expr = nil %}
        {% if stmt.named_args %}
          {% for narg in stmt.named_args %}
            {% guard_expr = narg.value if narg.name.stringify == "if" %}
          {% end %}
        {% end %}
        {% arms << {stmt.args, guard_expr, stmt.block} %}
      {% elsif cname == "default" || cname == "otherwise" %}
        {% default_blk = stmt.block %}
      {% end %}
    {% end %}
  {% end %}
  %val = {{target}}
  # 'if false' anchors literal 'elsif ... else ... end' keyword balance for the macro lexer!
  if false
    nil
  {% for arm in arms %}
    {% patterns = arm[0] %}
    {% guard = arm[1] %}
    {% ablk = arm[2] %}
    {% pat = patterns[0] %}

    {% if pat.is_a?(ArrayLiteral) %}
      {% rest_pos = -1 %}
      {% for el, eidx in pat %}
        {% rest_pos = eidx if el.is_a?(RangeLiteral) %}
      {% end %}
      {% if rest_pos >= 0 %}
        {% head_n = rest_pos %}
        {% tail_n = pat.size - rest_pos - 1 %}
        elsif %val.is_a?(Array) && %val.size >= {{head_n + tail_n}}{% if guard %} && ({{guard}}){% end %}
          {% bidx = 0 %}
          {% for h in (0...head_n) %}
            {% if ablk.args[bidx] %}{{ablk.args[bidx].id}} = %val[{{h}}]{% end %}
            {% bidx = bidx + 1 %}
          {% end %}
          {% for t in (0...tail_n) %}
            {% if ablk.args[bidx] %}{{ablk.args[bidx].id}} = %val[%val.size - {{tail_n - t}}]{% end %}
            {% bidx = bidx + 1 %}
          {% end %}
          {{ablk.body}}
      {% else %}
        elsif %val.is_a?(Array) && %val.size == {{pat.size}}{% if guard %} && ({{guard}}){% end %}
          {{ablk.body}}
      {% end %}

    {% elsif pat.is_a?(Call) && !pat.receiver && pat.name.stringify == "dict" %}
      elsif %val.is_a?(Hash){% if pat.named_args %}{% for na in pat.named_args %} && %val.has_key?({{na.name.stringify}}){% nv = na.value %}{% if nv.is_a?(StringLiteral) || nv.is_a?(NumberLiteral) || nv.is_a?(BoolLiteral) %} && %val[{{na.name.stringify}}] == {{nv}}{% end %}{% end %}{% end %}{% if guard %} && ({{guard}}){% end %}
        {% bidx = 0 %}
        {% if pat.named_args %}
          {% for na in pat.named_args %}
            {% nv = na.value %}
            {% unless nv.is_a?(StringLiteral) || nv.is_a?(NumberLiteral) || nv.is_a?(BoolLiteral) %}
              {% if ablk.args[bidx] %}
                {{ablk.args[bidx].id}} = %val[{{na.name.stringify}}]
                {% bidx = bidx + 1 %}
              {% end %}
            {% end %}
          {% end %}
        {% end %}
        {{ablk.body}}

    {% elsif pat.is_a?(Path) %}
      elsif %val.is_a?({{pat}}){% if guard %} && ({{guard}}){% end %}
        {% if ablk && !ablk.args.empty? %}
          {{ablk.args[0].id}} = %val
        {% end %}
        {{ablk.body}}

    {% else %}
      elsif ({% for p, pidx in patterns %}{% if pidx > 0 %} || {% end %}({{p}} === %val){% end %}){% if guard %} && ({{guard}}){% end %}
        {{ablk.body}}
    {% end %}
  {% end %}
  {% if default_blk %}
    else
      {{default_blk.body}}
  {% else %}
    else
      nil
  {% end %}
  end
end

def classify_event(ev : PacketPayload) : String
  match ev do
    # 1. Array head/tail range destructuring: [first, .., last]
    is [first, .., last] do |f, l|
      "ARRAY_ENDS(first=#{f}, last=#{l})"
    end

    # 2. Structural dict matching literal 'kind: "hit"' + capturing 'target' & 'dmg'
    is dict(kind: "hit", target: who, dmg: amount) do |who, amount|
      "COMBAT_HIT(target=#{who}, dmg=#{amount})"
    end

    # 3. Typed struct downcast with 'if:' guard clause
    is BossAlert, if: ev.as(BossAlert).severity >= 8 do |alert|
      "CRITICAL_BOSS(#{alert.boss}, sev=#{alert.severity})"
    end

    is BossAlert do |alert|
      "MINOR_BOSS(#{alert.boss}, sev=#{alert.severity})"
    end

    is "ping", "heartbeat" do
      "KEEPALIVE"
    end

    default do
      "UNHANDLED(#{ev.inspect})"
    end
  end || "NONE"
end

events : Array(PacketPayload) = [
  [10, 25, 50, 99],
  {"kind" => "hit", "target" => "CrystalGolem", "dmg" => "140"},
  BossAlert.new("ObsidianWarden", 9),
  BossAlert.new("CaveSlime", 3),
  "heartbeat",
]

puts "=== Lapis Expression-Oriented match DSL ==="
events.each_with_index do |e, i|
  puts "  #{i + 1}) #{classify_event(e)}"
end
`,
    },
  },
  {
    id: 'lapis_typed_signals_operators',
    tier: 'macros_dsl',
    category: 'dsl_lapis',
    label: 'Lapis Typed Signals & C#-Style += / -= Operators (2-File)',
    summary: 'Adapted from sol-vin/lapis: signal macro parsing TypeDeclarations, FNV-1a hashes, one-shot listeners, and += / -= Proc sugar.',
    tags: ['lapis', 'signals', 'macros', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "./signals_dsl"

class RaidBoss
  include LapisSignals

  getter name : String
  getter hp : Int32
  getter max_hp : Int32

  # Lapis 'signal' macro parses both typed argument lists and 0-arg identifiers!
  signal health_changed(current_hp : Int32, max_hp : Int32)
  signal phase_entered(phase_name : String)
  signal defeated

  def initialize(@name : String, @max_hp : Int32)
    @hp = @max_hp
  end

  def apply_damage(amount : Int32) : Nil
    return if @hp <= 0
    prev = @hp
    @hp = Math.max(0, @hp - amount)
    emit(health_changed, @hp, @max_hp)
    if prev > (@max_hp // 2) && @hp <= (@max_hp // 2) && @hp > 0
      emit(phase_entered, "Enraged-Crystal-Armor")
    end
    emit(defeated) if @hp == 0
  end
end

boss = RaidBoss.new("Wavellite Colossus", 200)
puts "Signal Hashes : health_changed=0x#{boss.health_changed_hash.to_s(16)} | defeated=0x#{boss.defeated_hash.to_s(16)}"

# 1. C#-style '+=' operator sugar enabled by Lapis's identity setter trick!
hud_listener = ->(hp : Int32, max : Int32) do
  puts "  [HUD +=] HP Bar: #{hp}/#{max} (#{((hp.to_f / max) * 100).round(1)}%)"
end
boss.health_changed += hud_listener

# 2. One-shot listener via 'on(..., once: true)' — fires once and auto-detaches
on(boss.phase_entered, once: true) do |phase|
  puts "  [ONCE] Boss shifted into phase: #{phase}!"
end

on(boss.defeated) do
  puts "  [VICTORY] #{boss.name} shattered!"
end

puts "\\n--- Hit 1 (-110 HP): triggers HUD + one-shot phase shift ---"
boss.apply_damage(110)

puts "\\n--- Unsubscribing HUD via C#-style '-=' operator ---"
boss.health_changed -= hud_listener

puts "--- Hit 2 (-90 HP): HUD detached, defeated fires ---"
boss.apply_damage(90)
`,
      'signals_dsl.cr': `# Adapted from sol-vin/lapis (libgodot/macros/signals.cr & cs_extras/signal_operators.cr)
module LapisSignals
  def self.fnv1a_64(text : String) : UInt64
    h = 14695981039346656037_u64
    text.each_byte do |b|
      h ^= b.to_u64
      h &*= 1099511628211_u64
    end
    h
  end

  class Signal0
    getter name : String
    @subs = [] of NamedTuple(proc: -> Nil, once: Bool)

    def initialize(@name : String); end

    def connect(once : Bool = false, &block : -> Nil) : -> Nil
      @subs << {proc: block, once: once}
      block
    end

    def +(cb : -> Nil) : self
      connect(&cb)
      self
    end

    def -(cb : -> Nil) : self
      @subs.reject! { |entry| entry[:proc] == cb }
      self
    end

    def emit : Nil
      snapshot = @subs.dup
      @subs.reject!(&.[:once])
      snapshot.each(&.[:proc].call)
    end
  end

  class TypedSignal(*T)
    getter name : String
    @subs = [] of NamedTuple(proc: Proc(*T, Nil), once: Bool)

    def initialize(@name : String); end

    def connect(once : Bool = false, &block : *T -> Nil) : Proc(*T, Nil)
      @subs << {proc: block, once: once}
      block
    end

    def +(cb : Proc(*T, Nil)) : self
      @subs << {proc: cb, once: false}
      self
    end

    def -(cb : Proc(*T, Nil)) : self
      @subs.reject! { |entry| entry[:proc] == cb }
      self
    end

    def emit(*args : *T) : Nil
      snapshot = @subs.dup
      @subs.reject!(&.[:once])
      snapshot.each { |entry| entry[:proc].call(*args) }
    end
  end

  macro signal(decl)
    {%
      if decl.is_a?(Call)
        sig_name = decl.name
        param_types = decl.args.map do |a|
          raise "signal '#{sig_name}' arguments must carry types (x : Type)" unless a.is_a?(TypeDeclaration)
          a.type
        end
      else
        sig_name = decl
        param_types = [] of ASTNode
      end
    %}

    def {{sig_name.id}}_hash : UInt64
      @@_hash_{{sig_name.id}} ||= ::LapisSignals.fnv1a_64({{sig_name.id.stringify}})
    end

    {% if param_types.size > 0 %}
      @_sig_{{sig_name.id}} : ::LapisSignals::TypedSignal({{param_types.splat}})? = nil

      def {{sig_name.id}} : ::LapisSignals::TypedSignal({{param_types.splat}})
        @_sig_{{sig_name.id}} ||= ::LapisSignals::TypedSignal({{param_types.splat}}).new({{sig_name.id.stringify}})
      end

      # Identity setter enables Crystal 'obj.my_signal += proc' & '-=' expansion!
      def {{sig_name.id}}=(val : ::LapisSignals::TypedSignal({{param_types.splat}})) : ::LapisSignals::TypedSignal({{param_types.splat}})
        val
      end
    {% else %}
      @_sig_{{sig_name.id}} : ::LapisSignals::Signal0? = nil

      def {{sig_name.id}} : ::LapisSignals::Signal0
        @_sig_{{sig_name.id}} ||= ::LapisSignals::Signal0.new({{sig_name.id.stringify}})
      end

      def {{sig_name.id}}=(val : ::LapisSignals::Signal0) : ::LapisSignals::Signal0
        val
      end
    {% end %}
  end
end

macro on(sig, once = false, &block)
  {{sig}}.connect(once: {{once}}) {{block}}
end

macro emit(sig, *args)
  {{sig}}.emit({{args.splat}})
end
`,
    },
  },
  {
    id: 'lapis_signal_bus_singleton',
    tier: 'macros_dsl',
    category: 'dsl_lapis',
    label: 'Lapis signal_bus Macro Nesting (Singleton Event Bus)',
    summary: 'Adapted from sol-vin/lapis (libgodot/signal_bus.cr): outer signal_bus macro wrapping nested signal declarations in a typed singleton.',
    tags: ['lapis', 'macro-nesting', 'signals', 'DSL'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Adapted from sol-vin/lapis (src/libgodot/signal_bus.cr):
# Outer 'signal_bus' macro generates a lazy singleton class and yields its block
# directly into the class body where nested 'signal' macros expand in place!

class TypedChannel(*T)
  @listeners = [] of Proc(*T, Nil)

  def on(&block : *T -> Nil) : Nil
    @listeners << block
  end

  def emit(*args : *T) : Nil
    @listeners.each(&.call(*args))
  end
end

module BusSignals
  macro signal(decl)
    {% if decl.is_a?(Call) %}
      {% sname = decl.name.id %}
      {% ptypes = decl.args.map(&.type) %}
      @_{{sname}} : TypedChannel({{ptypes.splat}})? = nil
      def {{sname}} : TypedChannel({{ptypes.splat}})
        @_{{sname}} ||= TypedChannel({{ptypes.splat}}).new
      end
    {% end %}
  end
end

macro signal_bus(bus_name, &block)
  class {{bus_name.id}}
    include BusSignals

    @@instance : {{bus_name.id}}? = nil

    def self.instance : {{bus_name.id}}
      @@instance ||= new
    end

    # Yielding here expands every nested 'signal ...' macro call inside {{bus_name.id}}!
    {{yield}}
  end
end

# Declarative global event aggregator with zero tight coupling between subsystems:
signal_bus ExpeditionEvents do
  signal cavern_entered(depth_m : Int32, biome : String)
  signal specimen_mined(mineral : String, purity : Float64)
  signal quota_reached(total_grams : Int32)
end

# Subsystem A: Telemetry Logger
log = [] of String
ExpeditionEvents.instance.cavern_entered.on do |depth, biome|
  log << "LOG: Entered #{biome} at -#{depth}m"
end

# Subsystem B: Inventory & Quota Monitor
mined_count = 0
ExpeditionEvents.instance.specimen_mined.on do |mineral, purity|
  mined_count += 1
  puts "  [Inventory] +1 #{mineral} (purity=#{(purity * 100).round(1)}%)"
  if mined_count == 2
    ExpeditionEvents.instance.quota_reached.emit(450)
  end
end

# Subsystem C: Extraction Pod
ExpeditionEvents.instance.quota_reached.on do |grams|
  log << "POD: Extraction beacon armed (#{grams}g payload)"
end

puts "=== Emitting Decoupled Events Through Lapis signal_bus ==="
ExpeditionEvents.instance.cavern_entered.emit(320, "Phosphate Geode")
ExpeditionEvents.instance.specimen_mined.emit("Wavellite", 0.964)
ExpeditionEvents.instance.specimen_mined.emit("Variscite", 0.912)
puts "Audit Trail : #{log.join(" | ")}"
`,
    },
  },
  {
    id: 'lapis_onready_pool_dsl',
    tier: 'macros_dsl',
    category: 'dsl_lapis',
    label: 'Lapis onready (~"Path") Lazy Refs & node_pool DSL',
    summary: 'Adapted from sol-vin/lapis: unwraps unary ~ Call AST nodes for lazy dead-checked tree lookups plus with ... yield object pooling.',
    tags: ['lapis', 'onready', 'macros', 'AST'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Adapted from sol-vin/lapis (libgodot/macros/node_refs.cr & libgodot/pool.cr):
# 1. 'onready prop : Type = ~"Path/To/Node"' unwraps TypeDeclaration + unary '~' Call AST
#    to synthesize a lazy-cached scene-tree lookup with generation-ID dead-pointer checks.
# 2. 'node_pool bolts : Bolt, capacity: 3' + 'acquire { ... }' uses 'with item yield item'!

class SceneNode
  @@next_gen = 1_u64
  getter name : String
  getter gen_id : UInt64
  getter? alive : Bool = true
  @children = {} of String => SceneNode

  def initialize(@name : String)
    @gen_id = @@next_gen
    @@next_gen += 1
  end

  def add(child : SceneNode) : SceneNode
    @children[child.name] = child
    child
  end

  def destroy! : Nil
    @alive = false
  end

  def check_alive! : self
    raise "DisposedNodeError: '#{@name}' (gen=#{@gen_id}) was destroyed!" unless @alive
    self
  end

  def resolve_path(path : String) : SceneNode
    cur : SceneNode = self
    path.split('/').each do |seg|
      cur = cur.@children[seg]? || raise "Missing scene node '#{seg}' in '#{path}'"
    end
    cur.check_alive!
  end
end

class MuzzleNode < SceneNode
  property x : Float64 = 12.0
  property y : Float64 = 4.5
end

class HudCounter < SceneNode
  property shots : Int32 = 0
end

class NodePool(T)
  getter available = [] of T
  getter active = [] of T

  def initialize(@owner : SceneNode, @capacity : Int32)
    @capacity.times { |i| @available << T.new("#{T.name}##{i + 1}") }
  end

  # Lapis's 'with item yield item' lets caller blocks configure fields directly!
  def acquire(&) : T
    item = @available.pop? || T.new("#{T.name}#fallback")
    @active << item
    with item yield item
    item
  end

  def release(item : T) : Nil
    if @active.delete(item)
      @available << item
    end
  end
end

macro onready(decl)
  {% unless decl.is_a?(TypeDeclaration) %}
    {% raise "onready expects 'name : Type = ~\\"NodePath\\"'" %}
  {% end %}
  {%
    v_name = decl.var.id
    v_type = decl.type
    rhs = decl.value
    # Unwrap unary '~"Rig/Muzzle"' Call AST node just like Lapis's node_refs.cr!
    if rhs.is_a?(Call) && rhs.name.stringify == "~"
      path_expr = rhs.receiver ? rhs.receiver : rhs.args[0]
    else
      path_expr = rhs
    end
  %}
  @_lazy_{{v_name}} : {{v_type}}? = nil

  def {{v_name}} : {{v_type}}
    if cached = @_lazy_{{v_name}}
      return cached.check_alive!
    end
    resolved = resolve_path({{path_expr}}).as({{v_type}})
    @_lazy_{{v_name}} = resolved
    resolved
  end
end

macro node_pool(decl, capacity = 4)
  {% if decl.is_a?(TypeDeclaration) %}
    @_pool_{{decl.var.id}} : NodePool({{decl.type}})? = nil
    def {{decl.var.id}} : NodePool({{decl.type}})
      @_pool_{{decl.var.id}} ||= NodePool({{decl.type}}).new(self, {{capacity}})
    end
  {% end %}
end

class PlasmaBolt < SceneNode
  property x : Float64 = 0.0
  property y : Float64 = 0.0
  property speed : Float64 = 0.0

  def arm(px : Float64, py : Float64, spd : Float64) : Nil
    @x, @y, @speed = px, py, spd
  end
end

class PlayerShip < SceneNode
  onready muzzle : MuzzleNode = ~"Rig/Muzzle"
  onready hud : HudCounter = ~"UI/HudCounter"
  node_pool bolts : PlasmaBolt, capacity: 2

  def fire!(speed : Float64) : PlasmaBolt
    mx, my = muzzle.x, muzzle.y
    hud.shots += 1
    bolts.acquire do
      # Implicit receiver 'self' inside 'acquire' is the pooled PlasmaBolt!
      arm(mx, my, speed)
    end
  end
end

ship = PlayerShip.new("Interceptor")
rig = ship.add(SceneNode.new("Rig"))
rig.add(MuzzleNode.new("Muzzle"))
ui = ship.add(SceneNode.new("UI"))
ui.add(HudCounter.new("HudCounter"))

b1 = ship.fire!(720.0)
b2 = ship.fire!(840.0)
puts "Fired 2 pooled bolts : b1=#{b1.name}@(#{b1.x},#{b1.y},v=#{b1.speed}) | pool(avail=#{ship.bolts.available.size}, active=#{ship.bolts.active.size})"
ship.bolts.release(b1)
b3 = ship.fire!(910.0)
puts "Reused recycled bolt : b3=#{b3.name} (hud.shots=#{ship.hud.shots}, avail=#{ship.bolts.available.size})"

ship.muzzle.destroy!
begin
  ship.fire!(500.0)
rescue ex
  puts "Dead-Node Guard      : caught #{ex.message}"
end
`,
    },
  },
  {
    id: 'lapis_frame_arena_dsl',
    tier: 'macros_dsl',
    category: 'dsl_lapis',
    label: 'Lapis FrameArena & @[ZeroAllocation] Scoped Memory DSL',
    summary: 'Adapted from sol-vin/lapis (dsl/frame_arena_dsl.cr): bump-pointer FrameArena, nested cursor rewind scopes, and zero-GC per-tick slices.',
    tags: ['lapis', 'FrameArena', 'Annotations', 'memory'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Adapted from sol-vin/lapis (src/lapis/dsl/frame_arena_dsl.cr):
# Two-tier per-frame bump-pointer arena with nested 'arena.scope { ... }' cursor
# rewinds, aligned Slice(T) & ArenaBuffer(T) views, and @[ZeroAllocation] tagging!

annotation ZeroAllocation; end
annotation HotPath; end

record ContactHit, entity_id : Int32, penetration : Float32

struct ArenaBuffer(T)
  getter capacity : Int32
  getter size : Int32 = 0

  def initialize(@ptr : Pointer(T), @capacity : Int32)
  end

  @[ZeroAllocation]
  def push(val : T) : Bool
    return false if @size >= @capacity
    @ptr[@size] = val
    @size += 1
    true
  end

  def to_slice : Slice(T)
    Slice.new(@ptr, @size)
  end
end

class FrameArena
  getter capacity : Int32
  getter offset : Int32 = 0
  getter peak_bytes : Int32 = 0
  getter frame_index : UInt64 = 0_u64

  def initialize(@capacity : Int32 = 16_384)
    @base = Pointer(UInt8).malloc(@capacity)
  end

  @[ZeroAllocation]
  @[HotPath]
  def alloc_aligned(bytes : Int32, align : Int32) : Pointer(UInt8)
    mask = align - 1
    aligned = (@offset + mask) & ~mask
    next_off = aligned + bytes
    raise "FrameArena overflow (#{next_off} > #{@capacity})" if next_off > @capacity
    @offset = next_off
    @peak_bytes = next_off if next_off > @peak_bytes
    @base + aligned
  end

  def slice(type : T.class, count : Int32) : Slice(T) forall T
    ptr = alloc_aligned(sizeof(T) * count, alignof(T)).as(Pointer(T))
    ptr.clear(count)
    Slice.new(ptr, count)
  end

  def buffer(type : T.class, cap : Int32) : ArenaBuffer(T) forall T
    ptr = alloc_aligned(sizeof(T) * cap, alignof(T)).as(Pointer(T))
    ArenaBuffer(T).new(ptr, cap)
  end

  # Saves the bump cursor and rewinds automatically when the nested block exits!
  def scope(&block : FrameArena -> R) : R forall R
    saved = @offset
    begin
      yield self
    ensure
      @offset = saved
    end
  end

  def tick! : Nil
    @offset = 0
    @frame_index += 1
  end
end

module LapisArenaDSL
  def self.frame_arena(capacity : Int32 = 8_192, &block : FrameArena -> Nil) : FrameArena
    arena = FrameArena.new(capacity)
    yield arena
    arena
  end
end

arena = LapisArenaDSL.frame_arena(4_096) do |fa|
  3.times do |tick|
    distances = fa.slice(Float32, 8)
    contacts = fa.buffer(ContactHit, 6)

    # Nested scratch scope for broadphase sorting — rewinds immediately after block!
    broadphase_hits = fa.scope do |scratch|
      candidates = scratch.slice(Int32, 16)
      16.times { |i| candidates[i] = (i * 7 + tick) % 5 }
      puts "  [Frame #{tick}] inside scratch scope: used=#{fa.offset}B"
      candidates.count { |v| v == 0 }
    end

    puts "  [Frame #{tick}] after scratch rewind: used=#{fa.offset}B (broadphase_hits=#{broadphase_hits})"
    broadphase_hits.times do |idx|
      distances[idx] = (idx + 1) * 1.25_f32
      contacts.push(ContactHit.new(100 + idx, distances[idx]))
    end
    puts "  [Frame #{tick}] contacts=#{contacts.to_slice.to_a}"
    fa.tick!
  end
end

puts "Arena Summary : frames=#{arena.frame_index} | final_offset=#{arena.offset}B | peak=#{arena.peak_bytes}B / #{arena.capacity}B"
`,
    },
  },
  {
    id: 'lapis_tween_await_dsl',
    tier: 'macros_dsl',
    category: 'dsl_lapis',
    label: 'Lapis Cooperative await_until Macro & Tween Sequence DSL',
    summary: 'Hygienic await_until macro suspending gameplay fibers across deterministic ticks alongside a fluent keyframe Tween builder.',
    tags: ['lapis', 'macros', 'fibers', 'builder'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Combines Lapis's cooperative 'await_until(predicate, max_ticks)' macro with a
# custom declarative 'TweenSequence.build' animation builder!

macro await_until(condition, max_ticks = 60)
  %ticks = 0
  until ({{condition}})
    %ticks += 1
    if %ticks >= {{max_ticks}}
      raise "await_until timed out after #{{{max_ticks}}} ticks waiting for: #{{{condition.stringify}}}"
    end
    Fiber.yield
  end
  %ticks
end

class AirlockGate
  property openness : Float64 = 0.0
  property pressure_kpa : Float64 = 101.3
  property locked : Bool = true
end

class TweenStep
  getter label : String
  getter duration_ticks : Int32
  @tick : Int32 = 0

  def initialize(@label : String, @duration_ticks : Int32, @on_progress : Float64 -> Nil)
  end

  def advance! : Bool
    @tick += 1
    u = (@tick.to_f64 / @duration_ticks).clamp(0.0, 1.0)
    # Cubic ease-out: 1 - (1 - u)^3
    eased = 1.0 - (1.0 - u) ** 3
    @on_progress.call(eased)
    @tick >= @duration_ticks
  end
end

class TweenBuilder
  getter steps = [] of TweenStep

  def tween(label : String, ticks : Int32, from : Float64, to : Float64, &setter : Float64 -> Nil) : self
    @steps << TweenStep.new(label, ticks, ->(eased : Float64) {
      setter.call(from + (to - from) * eased)
    })
    self
  end

  def action(label : String, & callback : -> Nil) : self
    @steps << TweenStep.new(label, 1, ->(_u : Float64) { callback.call })
    self
  end
end

def build_tween(&) : Array(TweenStep)
  b = TweenBuilder.new
  with b yield b
  b.steps
end

gate = AirlockGate.new
timeline = build_tween do
  tween("depressurize", 4, from: 101.3, to: 0.0) { |v| gate.pressure_kpa = v.round(1) }
  action("disengage_bolts") { gate.locked = false }
  tween("slide_doors", 5, from: 0.0, to: 1.0) { |v| gate.openness = v.round(3) }
end

events = [] of String

# Cooperative gameplay fiber awaiting multi-stage physical conditions via 'await_until'!
done = Channel(Nil).new(1)
spawn do
  t1 = await_until(gate.pressure_kpa <= 5.0, max_ticks: 20)
  events << "Vacuum reached in #{t1} ticks (P=#{gate.pressure_kpa} kPa)"

  t2 = await_until(!gate.locked && gate.openness >= 0.85, max_ticks: 20)
  events << "Clearance granted (+#{t2} ticks, open=#{(gate.openness * 100).round(1)}%)"
  done.send(nil)
end

Fiber.yield # Prime coroutine before stepping timeline
tick_no = 0
until timeline.empty?
  tick_no += 1
  finished = timeline.first.advance!
  timeline.shift if finished
  Fiber.yield
end
done.receive

puts "=== Lapis Cooperative Tween + await_until Choreography (#{tick_no} ticks) ==="
events.each { |e| puts "  * #{e}" }
puts "Final Airlock : locked=#{gate.locked}, pressure=#{gate.pressure_kpa} kPa, openness=#{gate.openness}"
`,
    },
  },

  // ===========================================================================
  // TIER 03 // MACROS & DSLS — 12. REAL-WORLD FSMS & CUSTOM BUILDERS (6)
  // ===========================================================================
  {
    id: 'macros',
    tier: 'macros_dsl',
    category: 'dsl_builders_fsm',
    label: 'Transition-Table Enum FSM Macro (define_fsm)',
    summary: 'Generates strongly-typed enum states and guarded bang transition methods from a compile-time tuple table.',
    tags: ['macros', 'FSM', 'DSL', 'enum'],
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
    id: 'lapis_unified_fsm',
    tier: 'macros_dsl',
    category: 'dsl_builders_fsm',
    label: 'Lapis Dual-Paradigm Unified fsm Macro (2-File)',
    summary: 'Adapted from sol-vin/lapis (libgodot/fsm.cr): supports both Zero-Allocation Union Struct FSMs and Nested Symbol state blocks.',
    tags: ['lapis', 'FSM', 'macro-nesting', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "./lapis_fsm"

# =============================================================================
# PARADIGM A: Zero-Allocation Typed Union Struct FSM (Value-Type States!)
# =============================================================================
struct Idle; end
record Dashing, vx : Float64, duration : Float64
record Cooldown, remaining : Float64
alias PilotState = Idle | Dashing | Cooldown

class PilotController
  getter log = [] of String

  fsm PilotState, initial: Idle.new do
    on_enter Dashing do |s|
      @log << "ENTER Dashing(vx=#{s.vx}, dur=#{s.duration}s)"
    end

    on_exit Dashing do |_s|
      @log << "EXIT Dashing -> bleeding momentum"
    end

    on_enter Cooldown do |s|
      @log << "ENTER Cooldown(#{s.remaining}s)"
    end
  end
end

pilot = PilotController.new
pilot.transition_to(Dashing.new(480.0, 0.25))
pilot.transition_to(Cooldown.new(0.6))
puts "=== Paradigm A: Zero-Allocation Union Struct FSM ==="
puts "  Active Type : #{pilot.state.class} (#{pilot.state.inspect})"
pilot.log.each { |l| puts "  * #{l}" }

# =============================================================================
# PARADIGM B: Nested Symbol Macro FSM (fsm :mode -> state :name -> enter/update/exit)
# =============================================================================
class DroneSentinel
  property distance_m : Float64 = 35.0
  property heat : Float64 = 0.0

  fsm :mode, initial: :patrol do
    state :patrol do
      enter { puts "  [Drone] -> :patrol (scanning perimeter)" }
      update do |dt|
        @distance_m -= 20.0 * dt
        transition_to(:engage) if @distance_m <= 18.0
      end
      exit { puts "  [Drone] <- leaving :patrol (target at #{@distance_m}m)" }
    end

    state :engage do
      enter { puts "  [Drone] -> :engage (weapons hot!)" }
      update do |dt|
        @heat += 60.0 * dt
        transition_to(:vent) if @heat >= 50.0
      end
      exit { puts "  [Drone] <- leaving :engage (heat=#{@heat})" }
    end

    state :vent do
      enter { puts "  [Drone] -> :vent (radiators open)" }
      update { |dt| @heat = Math.max(0.0, @heat - 40.0 * dt) }
    end
  end
end

puts "\\n=== Paradigm B: Nested Symbol Macro FSM ==="
drone = DroneSentinel.new
drone.on_mode_changed { |old_s, new_s| puts "  [Hook] #{old_s} => #{new_s}" }
4.times { drone.update_state(0.5) }
puts "  Final Drone : mode=#{drone.mode}, heat=#{drone.heat}, time_in_state=#{drone.time_in_state}s"
`,
      'lapis_fsm.cr': `# Adapted from sol-vin/lapis (src/libgodot/fsm.cr):
# Nested 'state' macro + dual-paradigm 'fsm' macro inspecting AST node type!

macro state(name, &block)
  {% s_name = name.id %}
  {% enter_body = nil %}
  {% update_body = nil %}
  {% update_arg = "_dt".id %}
  {% exit_body = nil %}
  {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
  {% for expr in stmts %}
    {% if expr.is_a?(Call) %}
      {% if expr.name.stringify == "enter" && expr.block %}
        {% enter_body = expr.block.body %}
      {% elsif expr.name.stringify == "update" && expr.block %}
        {% update_body = expr.block.body %}
        {% update_arg = expr.block.args[0].id if !expr.block.args.empty? %}
      {% elsif expr.name.stringify == "exit" && expr.block %}
        {% exit_body = expr.block.body %}
      {% end %}
    {% end %}
  {% end %}

  private def _on_enter_{{s_name}} : Nil
    {{enter_body}}
  end

  private def _on_update_{{s_name}}({{update_arg}} : Float64) : Nil
    {{update_body}}
  end

  private def _on_exit_{{s_name}} : Nil
    {{exit_body}}
  end
end

macro fsm(target_or_union, initial, &block)
  {% if target_or_union.is_a?(SymbolLiteral) %}
    {% var_name = target_or_union.id %}
    getter {{var_name}} : Symbol = {{initial}}
    getter previous_{{var_name}} : Symbol? = nil
    getter time_in_state : Float64 = 0.0
    @_{{var_name}}_init : Bool = false
    @_{{var_name}}_hooks = [] of Proc(Symbol, Symbol, Nil)

    def on_{{var_name}}_changed(&cb : Symbol, Symbol -> Nil) : Nil
      @_{{var_name}}_hooks << cb
    end

    {% states = [] of ASTNode %}
    {% if block %}
      {{block.body}}
      {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
      {% for expr in stmts %}
        {% if expr.is_a?(Call) && expr.name.stringify == "state" %}
          {% states << expr.args[0] %}
        {% end %}
      {% end %}
    {% end %}

    def transition_to(next_s : Symbol) : Bool
      return false if @_{{var_name}}_init && @{{var_name}} == next_s
      old_s = @{{var_name}}
      if @_{{var_name}}_init
        case old_s
        {% for s in states %}
        when {{s}} then _on_exit_{{s.id}}
        {% end %}
        end
      end
      @previous_{{var_name}} = old_s if @_{{var_name}}_init
      @{{var_name}} = next_s
      @time_in_state = 0.0
      was_init = @_{{var_name}}_init
      @_{{var_name}}_init = true
      case next_s
      {% for s in states %}
      when {{s}} then _on_enter_{{s.id}}
      {% end %}
      end
      @_{{var_name}}_hooks.each(&.call(old_s, next_s)) if was_init
      true
    end

    def update_state(dt : Float64) : Nil
      transition_to(@{{var_name}}) unless @_{{var_name}}_init
      @time_in_state += dt
      case @{{var_name}}
      {% for s in states %}
      when {{s}} then _on_update_{{s.id}}(dt)
      {% end %}
      end
    end
  {% else %}
    getter state : {{target_or_union}} = {{initial}}
    {% enter_arms = [] of Tuple(ASTNode, ASTNode) %}
    {% exit_arms = [] of Tuple(ASTNode, ASTNode) %}
    {% other_stmts = [] of ASTNode %}
    {% if block %}
      {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
      {% for expr in stmts %}
        {% if expr.is_a?(Call) && expr.name.stringify == "on_enter" && expr.block %}
          {% enter_arms << {expr.args[0], expr.block} %}
        {% elsif expr.is_a?(Call) && expr.name.stringify == "on_exit" && expr.block %}
          {% exit_arms << {expr.args[0], expr.block} %}
        {% else %}
          {% other_stmts << expr %}
        {% end %}
      {% end %}
    {% end %}
    {% for s in other_stmts %}{{s}}{% end %}

    def transition_to(new_s : {{target_or_union}}) : Nil
      old_s = @state
      {% if !exit_arms.empty? %}
        case old_s
        {% for arm in exit_arms %}
        when {{arm[0]}}
          {% if !arm[1].args.empty? %}{{arm[1].args[0].id}} = old_s{% end %}
          {{arm[1].body}}
        {% end %}
        end
      {% end %}
      @state = new_s
      {% if !enter_arms.empty? %}
        case new_s
        {% for arm in enter_arms %}
        when {{arm[0]}}
          {% if !arm[1].args.empty? %}{{arm[1].args[0].id}} = new_s{% end %}
          {{arm[1].body}}
        {% end %}
        end
      {% end %}
    end
  {% end %}
end
`,
    },
  },
  {
    id: 'hierarchical_hfsm_guards_dsl',
    tier: 'macros_dsl',
    category: 'dsl_builders_fsm',
    label: 'Hierarchical Guarded State Machine (HFSM) Builder',
    summary: 'Custom nested state-hierarchy builder with Lowest-Common-Ancestor exit/enter ordering and parent catch-all guards.',
    tags: ['FSM', 'builder', 'DSL', 'architecture'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `class ReactorContext
  property core_temp_c : Float64 = 310.0
  property coolant_ok : Bool = true
  getter trace = [] of String

  def record!(msg : String) : Nil
    @trace << msg
    nil
  end
end

class HfsmNode
  getter id : Symbol
  getter parent : Symbol?
  getter enter_cb : (ReactorContext -> Nil)?
  getter exit_cb : (ReactorContext -> Nil)?

  def initialize(@id, @parent, @enter_cb = nil, @exit_cb = nil); end
end

record HfsmRule,
  event : Symbol,
  from : Symbol,
  to : Symbol,
  guard : (ReactorContext -> Bool)?,
  label : String

class HfsmBuilder
  getter nodes = {} of Symbol => HfsmNode
  getter rules = [] of HfsmRule
  @parent_stack = [] of Symbol

  def state(id : Symbol,
            enter : (ReactorContext -> Nil)? = nil,
            exit : (ReactorContext -> Nil)? = nil,
            &) : Nil
    @nodes[id] = HfsmNode.new(id, @parent_stack.last?, enter, exit)
    @parent_stack << id
    with self yield
    @parent_stack.pop
  end

  def state(id : Symbol,
            enter : (ReactorContext -> Nil)? = nil,
            exit : (ReactorContext -> Nil)? = nil) : Nil
    @nodes[id] = HfsmNode.new(id, @parent_stack.last?, enter, exit)
  end

  def on(event : Symbol, from : Symbol, to : Symbol,
         note : String = "",
         guard : (ReactorContext -> Bool)? = nil) : Nil
    @rules << HfsmRule.new(event, from, to, guard, note)
  end
end

class HfsmRuntime
  getter current : Symbol

  def initialize(@nodes : Hash(Symbol, HfsmNode), @rules : Array(HfsmRule), initial : Symbol, @ctx : ReactorContext)
    @current = initial
    ancestry(initial).reverse_each do |s|
      @nodes[s].enter_cb.try(&.call(@ctx))
    end
  end

  # Returns [leaf, parent, root, ...]
  def ancestry(s : Symbol) : Array(Symbol)
    chain = [] of Symbol
    cur : Symbol? = s
    while id = cur
      chain << id
      cur = @nodes[id].parent
    end
    chain
  end

  def dispatch(event : Symbol) : Bool
    active_chain = ancestry(@current)
    # Match innermost state first, bubbling up to parent superstates!
    active_chain.each do |candidate_from|
      @rules.each do |r|
        next unless r.event == event && r.from == candidate_from
        if g = r.guard
          next unless g.call(@ctx)
        end
        transition_lca(@current, r.to)
        return true
      end
    end
    false
  end

  private def transition_lca(from_s : Symbol, to_s : Symbol) : Nil
    from_anc = ancestry(from_s)
    to_anc = ancestry(to_s)
    lca = from_anc.find { |a| to_anc.includes?(a) }

    # Exit from current leaf up to (but excluding) LCA
    from_anc.each do |s|
      break if s == lca
      @nodes[s].exit_cb.try(&.call(@ctx))
    end

    # Enter from below LCA down to target leaf
    enter_list = [] of Symbol
    to_anc.each do |s|
      break if s == lca
      enter_list << s
    end
    enter_list.reverse_each { |s| @nodes[s].enter_cb.try(&.call(@ctx)) }
    @current = to_s
  end
end

def build_hfsm(&) : HfsmBuilder
  builder = HfsmBuilder.new
  with builder yield
  builder
end

b = build_hfsm do
  state(:operational,
    enter: ->(c : ReactorContext) { c.record!(">> enter :operational") },
    exit: ->(c : ReactorContext) { c.record!("<< exit :operational") }
  ) do
    state(:standby,
      enter: ->(c : ReactorContext) { c.record!("  >> enter :standby") },
      exit: ->(c : ReactorContext) { c.record!("  << exit :standby") }
    )
    state(:generating,
      enter: ->(c : ReactorContext) { c.record!("  >> enter :generating") },
      exit: ->(c : ReactorContext) { c.record!("  << exit :generating") }
    )
  end

  state(:scram_lockout,
    enter: ->(c : ReactorContext) { c.record!(">> ENTER :scram_lockout (CONTROL RODS DROPPED)") }
  )

  on(:ignite, from: :standby, to: :generating,
    note: "coolant must be nominal",
    guard: ->(c : ReactorContext) { c.coolant_ok && c.core_temp_c < 500.0 })

  # Parent superstate rule: catches :thermal_trip from ANY child of :operational!
  on(:thermal_trip, from: :operational, to: :scram_lockout,
    note: "temp >= 750C",
    guard: ->(c : ReactorContext) { c.core_temp_c >= 750.0 })
end

ctx = ReactorContext.new
fsm = HfsmRuntime.new(b.nodes, b.rules, :standby, ctx)

puts "1) Initial ancestry : #{fsm.ancestry(fsm.current).join(" < ")}"
fsm.dispatch(:ignite)
puts "2) After :ignite    : state=#{fsm.current} | temp=#{ctx.core_temp_c}C (thermal_trip accepted?=#{fsm.dispatch(:thermal_trip)})"
ctx.core_temp_c = 812.0
puts "3) Temp=812C trip   : accepted?=#{fsm.dispatch(:thermal_trip)} -> state=#{fsm.current}"
puts "\\n=== Hierarchical LCA Entry/Exit Trace ==="
ctx.trace.each { |line| puts "  #{line}" }
`,
    },
  },
  {
    id: 'lapis_celestine_builders',
    tier: 'macros_dsl',
    category: 'dsl_builders_fsm',
    label: 'Lapis / Celestine Context-Receiver Builders (3-File)',
    summary: 'Adapted from sol-vin/lapis (celestine/dsl/builder.cr): mutable DSL contexts freezing into validated immutable domain structs.',
    tags: ['lapis', 'builder', 'DSL', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "./celestine_dsl"

hero = Celestine.character do |c|
  c.codename = "Warden-Vesper"
  c.move_speed = 9.4
  c.air_control = 0.72
  c.max_stamina = 135.0
  c.dash_cost = 24.0
end

hammer = Celestine.weapon_action("Seismic Shatter") do |w|
  w.windup_ms = 180
  w.active_ms = 95
  w.poise_damage = 68.0
  w.stamina_cost = 32.0
end

layer = Celestine.layer(3) do |l|
  l.title = "Hollow Phosphate Spire"
  l.gravity_scale = 0.88
  l.hazard_dps = 6.5
end

encounter = Celestine.encounter("spire_gate_ambush", layer: layer.number) do |e|
  e.music_cue = "ost_crystalline_pulse"
  e.spawn("Quartz Stalker", x: -8.0, y: 0.0, z: 14.0, elite: false)
  e.spawn("Obsidian Sentinel", x: 0.0, y: 1.5, z: 22.0, elite: true)
  e.spawn("Quartz Stalker", x: 8.0, y: 0.0, z: 14.0, elite: false)
end

puts "=== Celestine Frozen Value-Struct Profiles ==="
puts "Character : #{hero.codename} | speed=#{hero.move_speed}m/s | dashes_per_bar=#{hero.max_consecutive_dashes}"
puts "Action    : #{hammer.name} | frame_window=#{hammer.total_ms}ms | poise_dmg=#{hammer.poise_damage}"
puts "Layer ##{layer.number}  : #{layer.title} (gravity=#{layer.gravity_scale}g, hazard=#{layer.hazard_dps} dps)"
puts "Encounter : #{encounter.id} [layer=#{encounter.layer}, cue=#{encounter.music_cue}, elites=#{encounter.elite_count}/#{encounter.spawns.size}]"
encounter.spawns.each do |sp|
  tag = sp.elite ? "[ELITE]" : "[MOB]  "
  puts "  #{tag} #{sp.archetype.ljust(18)} @ (#{sp.x}, #{sp.y}, #{sp.z})"
end
`,
      'profiles.cr': `# Immutable runtime structs produced by Celestine's mutable builder contexts
module Celestine
  record CharacterProfile,
    codename : String,
    move_speed : Float64,
    air_control : Float64,
    max_stamina : Float64,
    dash_cost : Float64 do
    def max_consecutive_dashes : Int32
      (max_stamina / dash_cost).floor.to_i
    end
  end

  record WeaponActionProfile,
    name : String,
    windup_ms : Int32,
    active_ms : Int32,
    poise_damage : Float64,
    stamina_cost : Float64 do
    def total_ms : Int32
      windup_ms + active_ms
    end
  end

  record LayerProfile,
    number : Int32,
    title : String,
    gravity_scale : Float64,
    hazard_dps : Float64

  record SpawnEntry,
    archetype : String,
    x : Float64,
    y : Float64,
    z : Float64,
    elite : Bool

  record EncounterSpec,
    id : String,
    layer : Int32,
    music_cue : String,
    spawns : Array(SpawnEntry) do
    def elite_count : Int32
      spawns.count(&.elite)
    end
  end
end
`,
      'celestine_dsl.cr': `# Adapted from sol-vin/lapis (src/celestine/dsl/builder.cr)
require "./profiles"

module Celestine
  class CharacterBuilder
    property codename : String = "Unnamed"
    property move_speed : Float64 = 7.5
    property air_control : Float64 = 0.5
    property max_stamina : Float64 = 100.0
    property dash_cost : Float64 = 25.0

    def build : CharacterProfile
      raise ArgumentError.new("dash_cost must be > 0") if @dash_cost <= 0
      CharacterProfile.new(@codename, @move_speed, @air_control.clamp(0.0, 1.0), @max_stamina, @dash_cost)
    end
  end

  class WeaponActionBuilder
    property windup_ms : Int32 = 120
    property active_ms : Int32 = 60
    property poise_damage : Float64 = 25.0
    property stamina_cost : Float64 = 15.0

    def initialize(@name : String); end

    def build : WeaponActionProfile
      WeaponActionProfile.new(@name, @windup_ms, @active_ms, @poise_damage, @stamina_cost)
    end
  end

  class LayerBuilder
    property title : String = "Untitled Layer"
    property gravity_scale : Float64 = 1.0
    property hazard_dps : Float64 = 0.0

    def initialize(@number : Int32); end

    def build : LayerProfile
      LayerProfile.new(@number, @title, @gravity_scale, @hazard_dps)
    end
  end

  class EncounterBuilder
    property music_cue : String = "ambient_default"
    @spawns = [] of SpawnEntry

    def initialize(@id : String, @layer : Int32); end

    def spawn(archetype : String, *, x : Float64, y : Float64, z : Float64, elite : Bool = false) : self
      @spawns << SpawnEntry.new(archetype, x, y, z, elite)
      self
    end

    def build : EncounterSpec
      raise ArgumentError.new("Encounter '#{@id}' must define >= 1 spawn") if @spawns.empty?
      EncounterSpec.new(@id, @layer, @music_cue, @spawns.dup)
    end
  end

  def self.character(&block : CharacterBuilder -> Nil) : CharacterProfile
    ctx = CharacterBuilder.new
    yield ctx
    ctx.build
  end

  def self.weapon_action(name : String, &block : WeaponActionBuilder -> Nil) : WeaponActionProfile
    ctx = WeaponActionBuilder.new(name)
    yield ctx
    ctx.build
  end

  def self.layer(number : Int32, &block : LayerBuilder -> Nil) : LayerProfile
    ctx = LayerBuilder.new(number)
    yield ctx
    ctx.build
  end

  def self.encounter(id : String, *, layer : Int32 = 1, &block : EncounterBuilder -> Nil) : EncounterSpec
    ctx = EncounterBuilder.new(id, layer)
    yield ctx
    ctx.build
  end
end
`,
    },
  },
  {
    id: 'hierarchical_ui_tree_builder',
    tier: 'macros_dsl',
    category: 'dsl_builders_fsm',
    label: 'Declarative UI Box-Tree Builder (with ... yield + Macros)',
    summary: 'Combines macro-generated widget helpers with nested with ... yield scopes to lay out multi-column Unicode cards.',
    tags: ['builder', 'DSL', 'macros', 'TUI'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Declarative UI component tree builder combining 'with child yield' implicit
# receivers and a macro widget-tag generator!

class UiCardBuilder
  getter title : String
  getter lines = [] of String

  def initialize(@title : String)
  end

  macro def_widgets(*specs)
    {% for sp in specs %}
      def {{sp[0].id}}(label : String, value : String) : Nil
        @lines << "{{sp[1].id}} #{label}: #{value}"
      end
    {% end %}
  end

  def_widgets(
    {:metric, "•"},
    {:status, "◆"},
    {:tag, "#"}
  )

  def divider : Nil
    @lines << "────────────────────────"
  end

  def render(col_width : Int32) : Array(String)
    inner = col_width - 2
    out = [] of String
    hdr = " #{@title} "
    out << "┌" + hdr.ljust(inner, '─')[0, inner] + "┐"
    @lines.each do |ln|
      clipped = ln.size > inner - 2 ? ln[0, inner - 2] : ln
      out << "│ " + clipped.ljust(inner - 2) + " │"
    end
    out << "└" + ("─" * inner) + "┘"
    out
  end
end

class UiRowBuilder
  getter cards = [] of UiCardBuilder

  def card(title : String, &block) : Nil
    c = UiCardBuilder.new(title)
    with c yield
    @cards << c
  end
end

class UiPanelBuilder
  getter rows = [] of UiRowBuilder
  getter footers = [] of String

  def initialize(@heading : String, @width : Int32 = 60)
  end

  def row(&block) : Nil
    r = UiRowBuilder.new
    with r yield
    @rows << r
  end

  def footer(note : String) : Nil
    @footers << note
  end

  def to_s(io : IO) : Nil
    inner = @width - 2
    io << "╔" << ("═" * inner) << "╗\\n"
    io << "║ " << @heading.ljust(inner - 2) << " ║\\n"
    io << "╠" << ("═" * inner) << "╣\\n"

    @rows.each do |r|
      next if r.cards.empty?
      gap = 2
      col_w = ((inner - 2) - gap * (r.cards.size - 1)) // r.cards.size
      rendered = r.cards.map(&.render(col_w))
      max_h = rendered.max_of(&.size)
      max_h.times do |line_idx|
        joined = rendered.map { |col| col[line_idx]? || (" " * col_w) }.join(" " * gap)
        io << "║ " << joined.ljust(inner - 2) << " ║\\n"
      end
    end

    unless @footers.empty?
      io << "╟" << ("─" * inner) << "╢\\n"
      @footers.each do |f|
        io << "║ " << f.ljust(inner - 2) << " ║\\n"
      end
    end
    io << "╚" << ("═" * inner) << "╝"
  end
end

def ui_panel(heading : String, width : Int32 = 60, &block) : String
  panel = UiPanelBuilder.new(heading, width)
  with panel yield
  panel.to_s
end

dashboard = ui_panel("WAVELLITE // DECLARATIVE UI TREE BUILDER", width: 62) do
  row do
    card("03 // MACROS & DSL") do
      metric("Categories", "4 Tracks")
      status("Hygiene", "%gensym OK")
      divider
      tag("Source", "sol-vin/lapis")
    end

    card("WASM SANDBOX") do
      metric("Compiler", "Crystal 1.20")
      status("Backend", "LLVM 24 + LLD")
      divider
      tag("Target", "wasm32-pic")
    end
  end

  footer("Built declaratively via nested 'with ... yield' builders")
end

puts dashboard
`,
    },
  },
  {
    id: 'fluent_sql_query_builder_dsl',
    tier: 'macros_dsl',
    category: 'dsl_builders_fsm',
    label: 'Type-Safe Schema Macro & Fluent SQL Query Builder (2-File)',
    summary: 'Schema macro generates typed column operators (&, |, >=, in_list) compiling to parameterized SQL and in-memory execution.',
    tags: ['DSL', 'builder', 'SQL', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "./sql_dsl"

def_table Minerals, "minerals" do
  col id : Int32
  col name : String
  col system : String
  col mohs : Float64
end

dataset = [
  Minerals::Row.new(1, "Wavellite", "Orthorhombic", 3.5),
  Minerals::Row.new(2, "Topaz", "Orthorhombic", 8.0),
  Minerals::Row.new(3, "Tourmaline", "Trigonal", 7.5),
  Minerals::Row.new(4, "Gypsum", "Monoclinic", 2.0),
  Minerals::Row.new(5, "Tanzanite", "Orthorhombic", 6.5),
]

# Strongly-typed operator AST built from macro-generated column descriptors!
predicate = (Minerals.mohs >= 3.5) &
            Minerals.system.in_list(["Orthorhombic", "Trigonal"]) &
            (Minerals.name != "Topaz")

query = SqlQuery.from(Minerals.table_name)
  .project(Minerals.name, Minerals.system, Minerals.mohs)
  .where(predicate)
  .order_by(Minerals.mohs, :desc)
  .limit(3)

sql_text, bind_params = query.to_sql

puts "=== Parameterized SQL Output ==="
puts "  SQL    : #{sql_text}"
puts "  Params : #{bind_params.inspect}"

puts "\\n=== In-Memory Evaluation of Identical Predicate AST ==="
matched = dataset
  .select { |row| Minerals.eval_pred(predicate, row) }
  .sort_by { |row| -row.mohs }
  .first(3)

matched.each do |r|
  puts "  ##{r.id} #{r.name.ljust(12)} | #{r.system.ljust(13)} | Mohs #{r.mohs}"
end
`,
      'sql_dsl.cr': `alias SqlVal = Int32 | Float64 | String | Bool

abstract class PredExpr
  abstract def to_sql(params : Array(SqlVal)) : String

  def &(rhs : PredExpr) : PredExpr
    BoolJoinExpr.new("AND", self, rhs)
  end

  def |(rhs : PredExpr) : PredExpr
    BoolJoinExpr.new("OR", self, rhs)
  end
end

class CmpExpr(T) < PredExpr
  getter table : String, col_name : String, op : String, rhs : T

  def initialize(@table, @col_name, @op, @rhs); end

  def to_sql(params : Array(SqlVal)) : String
    params << @rhs.as(SqlVal)
    "#{@table}.#{@col_name} #{@op} $#{params.size}"
  end
end

class InListExpr(T) < PredExpr
  getter table : String, col_name : String, values : Array(T)

  def initialize(@table, @col_name, @values); end

  def to_sql(params : Array(SqlVal)) : String
    placeholders = @values.map do |v|
      params << v.as(SqlVal)
      "$#{params.size}"
    end
    "#{@table}.#{@col_name} IN (#{placeholders.join(", ")})"
  end
end

class BoolJoinExpr < PredExpr
  getter logic : String, left : PredExpr, right : PredExpr

  def initialize(@logic, @left, @right); end

  def to_sql(params : Array(SqlVal)) : String
    "(#{@left.to_sql(params)} #{@logic} #{@right.to_sql(params)})"
  end
end

struct TypedCol(T)
  getter table : String
  getter name : String

  def initialize(@table : String, @name : String); end

  def full_name : String; "#{@table}.#{@name}"; end
  def ==(v : T) : PredExpr; CmpExpr(T).new(@table, @name, "=", v); end
  def !=(v : T) : PredExpr; CmpExpr(T).new(@table, @name, "!=", v); end
  def >=(v : T) : PredExpr; CmpExpr(T).new(@table, @name, ">=", v); end
  def <=(v : T) : PredExpr; CmpExpr(T).new(@table, @name, "<=", v); end
  def in_list(list : Array(T)) : PredExpr; InListExpr(T).new(@table, @name, list); end
end

class SqlQuery
  @cols = [] of String
  @where_expr : PredExpr? = nil
  @order_clause : String? = nil
  @limit_n : Int32? = nil

  def self.from(table : String) : SqlQuery
    new(table)
  end

  def initialize(@table : String); end

  def project(*cols) : self
    cols.each { |c| @cols << c.full_name }
    self
  end

  def where(expr : PredExpr) : self
    @where_expr = expr
    self
  end

  def order_by(col, dir : Symbol = :asc) : self
    @order_clause = "#{col.full_name} #{dir == :desc ? "DESC" : "ASC"}"
    self
  end

  def limit(n : Int32) : self
    @limit_n = n
    self
  end

  def to_sql : {String, Array(SqlVal)}
    params = [] of SqlVal
    proj = @cols.empty? ? "*" : @cols.join(", ")
    sql = String.build do |io|
      io << "SELECT " << proj << " FROM " << @table
      if w = @where_expr
        io << " WHERE " << w.to_sql(params)
      end
      if ord = @order_clause
        io << " ORDER BY " << ord
      end
      if lim = @limit_n
        params << lim
        io << " LIMIT $" << params.size
      end
    end
    {sql, params}
  end
end

macro def_table(schema_name, sql_table, &block)
  {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
  {% cols = [] of ASTNode %}
  {% for s in stmts %}
    {% if s.is_a?(Call) && s.name.stringify == "col" && s.args[0].is_a?(TypeDeclaration) %}
      {% cols << s.args[0] %}
    {% end %}
  {% end %}

  module {{schema_name}}
    record Row, {% for c, idx in cols %}{{c.var.id}} : {{c.type}}{% if idx < cols.size - 1 %}, {% end %}{% end %}

    def self.table_name : String
      {{sql_table}}
    end

    {% for c in cols %}
      def self.{{c.var.id}} : TypedCol({{c.type}})
        TypedCol({{c.type}}).new({{sql_table}}, {{c.var.stringify}})
      end
    {% end %}

    def self.eval_pred(expr : PredExpr, row : Row) : Bool
      case expr
      when BoolJoinExpr
        expr.logic == "AND" ? (eval_pred(expr.left, row) && eval_pred(expr.right, row)) : (eval_pred(expr.left, row) || eval_pred(expr.right, row))
      {% for c in cols %}
      when CmpExpr({{c.type}})
        if expr.col_name == {{c.var.stringify}}
          lhs = row.{{c.var.id}}
          rhs = expr.rhs
          case expr.op
          when "="  then return lhs == rhs
          when "!=" then return lhs != rhs
          {% if c.type.stringify == "Int32" || c.type.stringify == "Float64" %}
          when ">=" then return lhs >= rhs
          when "<=" then return lhs <= rhs
          {% end %}
          end
        end
        false
      when InListExpr({{c.type}})
        expr.col_name == {{c.var.stringify}} ? expr.values.includes?(row.{{c.var.id}}) : false
      {% end %}
      else
        false
      end
    end
  end
end
`,
    },
  },

  // ===========================================================================
  // TIER 04 // WHOLE PROGRAMS & APPS — 13. COMPLETE APPLICATIONS, VMS & VISUALS (7)
  // ===========================================================================
  {
    id: 'lapis_tactical_encounter_sim',
    tier: 'programs',
    category: 'prog_apps',
    label: 'Lapis ECS, FSM & FrameArena Boss Encounter Sim (4-File)',
    summary: 'Complete 4-file Lapis gameplay engine combining signal_bus, nested FSMs, zero-allocation FrameArena AoE queries, and scenario builders.',
    tags: ['lapis', 'FSM', 'FrameArena', 'multi-file'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "colorize"
require "./encounter_builder"

Colorize.enabled = true

sim = EncounterDSL.scenario("Geode Sanctum // Wavellite Warden", arena_bytes: 4_096) do
  hero "Vesper", x: 0.0, hp: 140, attack_power: 34
  hero "Kael", x: 3.5, hp: 115, attack_power: 28
  boss "Wavellite Warden", x: 2.0, hp: 220, cleave_radius: 4.5
end

puts "◆ #{sim.title}".colorize(:light_cyan).bold
sim.run_ticks(6)

puts "\\n=== Post-Encounter Telemetry ===".colorize(:light_green).bold
puts "  Outcome          : #{sim.boss.hp == 0 ? "VICTORY (Boss Shattered)" : "IN_PROGRESS (Boss HP=#{sim.boss.hp})"}"
puts "  Boss Final Phase : #{sim.boss.stance}"
puts "  Signal Events    : #{BattleBus.instance.total_events}"
puts "  FrameArena Peak  : #{sim.arena.peak_bytes}B / #{sim.arena.capacity}B (retained_after_tick=#{sim.arena.offset}B)"
`,
      'lapis_runtime.cr': `# Core Lapis macro & memory primitives: signal_bus, nested fsm, and FrameArena
class BusTopic(*T)
  @subs = [] of Proc(*T, Nil)
  def on(&b : *T -> Nil) : Nil; @subs << b; end
  def emit(*args : *T) : Nil; @subs.each(&.call(*args)); end
end

macro signal_bus(name, &block)
  class {{name.id}}
    @@inst : {{name.id}}? = nil
    def self.instance : {{name.id}}; @@inst ||= new; end
    property total_events : Int32 = 0

    macro event(decl)
      \\{% if decl.is_a?(Call) %}
        \\{% ename = decl.name.id %}
        \\{% ptypes = decl.args.map(&.type) %}
        @_ev_\\{{ename}} = BusTopic(\\{{ptypes.splat}}).new
        def \\{{ename}} : BusTopic(\\{{ptypes.splat}}); @_ev_\\{{ename}}; end
      \\{% end %}
    end

    {{yield}}
  end
end

macro boss_state(name, &block)
  {% enter_b = nil %}
  {% step_b = nil %}
  {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
  {% for e in stmts %}
    {% if e.is_a?(Call) && e.name.stringify == "enter" && e.block %}
      {% enter_b = e.block.body %}
    {% elsif e.is_a?(Call) && e.name.stringify == "step" && e.block %}
      {% step_b = e.block.body %}
    {% end %}
  {% end %}
  private def _enter_{{name.id}} : Nil; {{enter_b}}; end
  private def _step_{{name.id}} : Nil; {{step_b}}; end
end

macro boss_fsm(field, initial, &block)
  getter {{field.id}} : Symbol = {{initial}}
  @_fsm_ready = false
  {% states = [] of ASTNode %}
  {{block.body}}
  {% stmts = block.body.is_a?(Expressions) ? block.body.expressions : [block.body] %}
  {% for e in stmts %}
    {% if e.is_a?(Call) && e.name.stringify == "boss_state" %}
      {% states << e.args[0] %}
    {% end %}
  {% end %}

  def shift_to(next_s : Symbol) : Nil
    return if @_fsm_ready && @{{field.id}} == next_s
    was_ready = @_fsm_ready
    old_s = @{{field.id}}
    @{{field.id}} = next_s
    @_fsm_ready = true
    case next_s
    {% for s in states %}
    when {{s}} then _enter_{{s.id}}
    {% end %}
    end
    if was_ready
      BattleBus.instance.total_events += 1
      BattleBus.instance.stance_changed.emit(old_s, next_s)
    end
  end

  def step_fsm! : Nil
    shift_to(@{{field.id}}) unless @_fsm_ready
    case @{{field.id}}
    {% for s in states %}
    when {{s}} then _step_{{s.id}}
    {% end %}
    end
  end
end

class MiniFrameArena
  getter capacity : Int32
  getter offset : Int32 = 0
  getter peak_bytes : Int32 = 0

  def initialize(@capacity : Int32)
    @mem = Pointer(UInt8).malloc(@capacity)
  end

  def slice(type : T.class, n : Int32) : Slice(T) forall T
    align = alignof(T)
    aligned = (@offset + align - 1) & ~(align - 1)
    bytes = sizeof(T) * n
    raise "Arena OOM" if aligned + bytes > @capacity
    @offset = aligned + bytes
    @peak_bytes = @offset if @offset > @peak_bytes
    ptr = (@mem + aligned).as(Pointer(T))
    ptr.clear(n)
    Slice.new(ptr, n)
  end

  def tick! : Nil
    @offset = 0
  end
end

signal_bus BattleBus do
  event stance_changed(from : Symbol, to : Symbol)
  event hit_landed(source : String, target : String, dmg : Int32, target_hp : Int32)
end
`,
      'combatants.cr': `require "./lapis_runtime"

class HeroUnit
  getter name : String
  property x : Float64
  property hp : Int32
  getter max_hp : Int32
  getter attack_power : Int32

  def initialize(@name, @x, @hp, @attack_power)
    @max_hp = @hp
  end

  def alive? : Bool; @hp > 0; end
end

class WardenBoss
  getter name : String
  property x : Float64
  property hp : Int32
  getter max_hp : Int32
  getter cleave_radius : Float64
  @charge_ticks : Int32 = 0

  def initialize(@name, @x, @hp, @cleave_radius)
    @max_hp = @hp
  end

  def take_damage(attacker : String, raw_dmg : Int32) : Nil
    return if @hp <= 0
    # Staggered bosses take 1.5x vulnerability damage!
    actual = stance == :staggered ? (raw_dmg * 3) // 2 : raw_dmg
    @hp = Math.max(0, @hp - actual)
    BattleBus.instance.total_events += 1
    BattleBus.instance.hit_landed.emit(attacker, @name, actual, @hp)
    shift_to(:shattered) if @hp == 0
  end

  boss_fsm :stance, initial: :guarding do
    boss_state :guarding do
      enter { @charge_ticks = 0 }
      step do
        @charge_ticks += 1
        shift_to(:telegraph_cleave) if @charge_ticks >= 1
      end
    end

    boss_state :telegraph_cleave do
      enter { }
      step { shift_to(:unleash_cleave) }
    end

    boss_state :unleash_cleave do
      enter { }
      step { shift_to(:staggered) }
    end

    boss_state :staggered do
      enter { @charge_ticks = 0 }
      step do
        @charge_ticks += 1
        shift_to(:guarding) if @charge_ticks >= 2
      end
    end

    boss_state :shattered do
      enter { }
      step { }
    end
  end
end
`,
      'encounter_builder.cr': `require "colorize"
require "./combatants"

class EncounterSimulation
  getter title : String
  getter heroes : Array(HeroUnit)
  getter boss : WardenBoss
  getter arena : MiniFrameArena

  def initialize(@title, @heroes, @boss, arena_bytes : Int32)
    @arena = MiniFrameArena.new(arena_bytes)
    wire_telemetry!
  end

  private def wire_telemetry! : Nil
    BattleBus.instance.stance_changed.on do |old_s, new_s|
      puts "    [FSM] Boss stance: #{old_s} -> #{new_s}".colorize(:yellow)
    end
    BattleBus.instance.hit_landed.on do |src, dst, dmg, rem_hp|
      puts "    [HIT] #{src} -> #{dst} (-#{dmg} HP, rem=#{rem_hp})".colorize(:white)
    end
  end

  def run_ticks(count : Int32) : Nil
    count.times do |t|
      break if @boss.hp <= 0
      puts "\\n  [Tick #{t + 1}] Boss(#{@boss.hp}/#{@boss.max_hp} HP, stance=#{@boss.stance})".colorize(:cyan)
      @boss.step_fsm!

      # Zero-allocation spatial distance query inside per-tick FrameArena!
      in_range_indices = @arena.slice(Int32, @heroes.size)
      hit_count = 0
      @heroes.each_with_index do |h, idx|
        next unless h.alive?
        if (h.x - @boss.x).abs <= @boss.cleave_radius
          in_range_indices[hit_count] = idx
          hit_count += 1
        end
      end

      if @boss.stance == :unleash_cleave
        hit_count.times do |i|
          target = @heroes[in_range_indices[i]]
          target.hp = Math.max(0, target.hp - 26)
          BattleBus.instance.total_events += 1
          BattleBus.instance.hit_landed.emit(@boss.name, target.name, 26, target.hp)
        end
      end

      @heroes.each do |h|
        break if @boss.hp <= 0
        @boss.take_damage(h.name, h.attack_power) if h.alive?
      end

      @arena.tick!
    end
  end
end

module EncounterDSL
  class Builder
    getter heroes = [] of HeroUnit
    @boss : WardenBoss? = nil

    def hero(name : String, *, x : Float64, hp : Int32, attack_power : Int32) : Nil
      @heroes << HeroUnit.new(name, x, hp, attack_power)
    end

    def boss(name : String, *, x : Float64, hp : Int32, cleave_radius : Float64) : Nil
      @boss = WardenBoss.new(name, x, hp, cleave_radius)
    end

    def build_sim(title : String, arena_bytes : Int32) : EncounterSimulation
      EncounterSimulation.new(title, @heroes, @boss.not_nil!, arena_bytes)
    end
  end

  def self.scenario(title : String, *, arena_bytes : Int32 = 4_096, &block) : EncounterSimulation
    b = Builder.new
    with b yield
    b.build_sim(title, arena_bytes)
  end
end
`,
    },
  },
  {
    id: 'multifile',
    tier: 'programs',
    category: 'prog_apps',
    label: '3D Vector & ANSI Sphere Raycaster (3-File App)',
    summary: 'Complete 3-file generic Vec3(T) math engine rendering a shaded 3D sphere in ANSI luminance blocks.',
    tags: ['multi-file', 'generics', 'raycaster', 'ansi'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "./vec3"
require "./sphere"

a = Vec3(Float64).new(1.0, 2.0, 3.0)
b = Vec3(Float64).new(4.0, -1.5, 2.5)
puts "Vec3 Algebra: a + b = #{a + b} | a · b = #{a.dot(b)} | a × b = #{a.cross(b)}\\n"

sphere = Sphere.new(Vec3(Float64).new(0.0, 0.0, -3.0), 1.25)
light = Vec3(Float64).new(-1.2, 1.4, 1.5).normalize
ramp = " .:-=+*#%@"

puts "Lambertian Raycast Sphere (Vec3(Float64)):"
(-8..8).each do |row|
  y = -row / 7.5
  line = String.build do |io|
    (-18..18).each do |col|
      x = col / 14.0
      ray_dir = Vec3(Float64).new(x, y, -1.6).normalize
      if t = sphere.intersect(Vec3(Float64).new(0.0, 0.0, 0.0), ray_dir)
        hit = ray_dir * t
        normal = (hit - sphere.center).normalize
        diffuse = Math.max(0.08, normal.dot(light))
        idx = (diffuse * (ramp.size - 1)).round.to_i.clamp(1, ramp.size - 1)
        io << "\\e[36m" << ramp[idx] << "\\e[0m"
      else
        io << ' '
      end
    end
  end
  puts "  #{line}"
end
`,
      'vec3.cr': `struct Vec3(T)
  getter x : T, y : T, z : T

  def initialize(@x : T, @y : T, @z : T)
  end

  def +(other : Vec3(T)) : Vec3(T)
    Vec3(T).new(@x + other.x, @y + other.y, @z + other.z)
  end

  def -(other : Vec3(T)) : Vec3(T)
    Vec3(T).new(@x - other.x, @y - other.y, @z - other.z)
  end

  def *(scalar : T) : Vec3(T)
    Vec3(T).new(@x * scalar, @y * scalar, @z * scalar)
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

  def normalize : Vec3(Float64)
    len = length
    Vec3(Float64).new(@x.to_f64 / len, @y.to_f64 / len, @z.to_f64 / len)
  end

  def to_s(io : IO) : Nil
    io << '(' << @x << ", " << @y << ", " << @z << ')'
  end
end
`,
      'sphere.cr': `require "./vec3"

struct Sphere
  getter center : Vec3(Float64)
  getter radius : Float64

  def initialize(@center : Vec3(Float64), @radius : Float64)
  end

  def intersect(origin : Vec3(Float64), dir : Vec3(Float64)) : Float64?
    oc = origin - @center
    b = oc.dot(dir)
    c = oc.dot(oc) - @radius * @radius
    disc = b * b - c
    return nil if disc < 0.0
    t = -b - Math.sqrt(disc)
    t > 0.001 ? t : nil
  end
end
`,
    },
  },
  {
    id: 'pratt_bytecode_vm',
    tier: 'programs',
    category: 'prog_apps',
    label: 'Expression Compiler & Stack Bytecode VM (4-File)',
    summary: 'Complete 4-file mini-language: lexer, Pratt precedence parser/compiler, disassembler, and stack VM.',
    tags: ['compiler', 'VM', 'multi-file', 'algorithms'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "./lexer"
require "./compiler"
require "./vm"

program = <<-SCRIPT
  let base = 12;
  let mohs = 3.5 * 2;
  let energy = (base + mohs) * 4 - 10 / 2;
  energy + mohs ^ 2
SCRIPT

tokens = MiniLang::Lexer.tokenize(program)
chunk = MiniLang::Compiler.compile(tokens)

puts "=== Disassembled Bytecode (#{chunk.code.size} instructions) ==="
chunk.code.each_with_index do |ins, ip|
  puts "  #{ip.to_s.rjust(2, '0')} | #{ins}"
end

vm = MiniLang::VM.new
result = vm.execute(chunk)
puts "\\n=== Execution Result ==="
puts "Final Top-of-Stack : #{result}"
puts "Globals Table      : #{vm.globals}"
`,
      'lexer.cr': `module MiniLang
  enum TokKind
    Number; Ident; Let; Assign; Semi
    Plus; Minus; Star; Slash; Caret; LParen; RParen; EOF
  end

  record Token, kind : TokKind, lexeme : String

  module Lexer
    def self.tokenize(src : String) : Array(Token)
      out = [] of Token
      i = 0
      while i < src.size
        ch = src[i]
        if ch.ascii_whitespace?
          i += 1
        elsif ch.ascii_number?
          start = i
          while i < src.size && (src[i].ascii_number? || src[i] == '.')
            i += 1
          end
          out << Token.new(:number, src[start...i])
        elsif ch.ascii_letter? || ch == '_'
          start = i
          while i < src.size && (src[i].ascii_alphanumeric? || src[i] == '_')
            i += 1
          end
          word = src[start...i]
          out << Token.new(word == "let" ? TokKind::Let : TokKind::Ident, word)
        else
          kind = case ch
                 when '=' then TokKind::Assign
                 when ';' then TokKind::Semi
                 when '+' then TokKind::Plus
                 when '-' then TokKind::Minus
                 when '*' then TokKind::Star
                 when '/' then TokKind::Slash
                 when '^' then TokKind::Caret
                 when '(' then TokKind::LParen
                 when ')' then TokKind::RParen
                 else          raise "Unexpected char '#{ch}'"
                 end
          out << Token.new(kind, ch.to_s)
          i += 1
        end
      end
      out << Token.new(:eof, "")
      out
    end
  end
end
`,
      'compiler.cr': `require "./lexer"

module MiniLang
  enum Op
    PushConst; LoadVar; StoreVar
    Add; Sub; Mul; Div; Pow; Neg; Pop
  end

  record Instr, op : Op, operand : Float64 | String | Nil = nil do
    def to_s(io : IO) : Nil
      io << op.to_s.upcase.ljust(10)
      io << ' ' << operand.inspect unless operand.nil?
    end
  end

  class BytecodeChunk
    getter code = [] of Instr
    def emit(op : Op, operand : Float64 | String | Nil = nil)
      @code << Instr.new(op, operand)
    end
  end

  class Compiler
    def self.compile(tokens : Array(Token)) : BytecodeChunk
      new(tokens).compile_program
    end

    def initialize(@tokens : Array(Token))
      @pos = 0
      @chunk = BytecodeChunk.new
    end

    private def peek : Token; @tokens[@pos]; end
    private def advance : Token; t = @tokens[@pos]; @pos += 1; t; end

    def compile_program : BytecodeChunk
      while !peek.kind.eof?
        if peek.kind.let?
          advance
          name = advance.lexeme
          raise "Expected '='" unless advance.kind.assign?
          parse_expr(0)
          @chunk.emit(:store_var, name)
          advance if peek.kind.semi?
        else
          parse_expr(0)
          if peek.kind.semi?
            advance
            @chunk.emit(:pop) unless peek.kind.eof?
          end
        end
      end
      @chunk
    end

    private def precedence(kind : TokKind) : Int32
      case kind
      when .plus?, .minus? then 10
      when .star?, .slash? then 20
      when .caret?         then 30
      else                      0
      end
    end

    private def parse_expr(min_prec : Int32) : Nil
      tok = advance
      case tok.kind
      when .number?
        @chunk.emit(:push_const, tok.lexeme.to_f64)
      when .ident?
        @chunk.emit(:load_var, tok.lexeme)
      when .minus?
        parse_expr(25)
        @chunk.emit(:neg)
      when .l_paren?
        parse_expr(0)
        raise "Expected ')'" unless advance.kind.r_paren?
      else
        raise "Unexpected token #{tok}"
      end

      while (prec = precedence(peek.kind)) > min_prec
        op_tok = advance
        next_min = op_tok.kind.caret? ? prec - 1 : prec
        parse_expr(next_min)
        case op_tok.kind
        when .plus?  then @chunk.emit(:add)
        when .minus? then @chunk.emit(:sub)
        when .star?  then @chunk.emit(:mul)
        when .slash? then @chunk.emit(:div)
        when .caret? then @chunk.emit(:pow)
        end
      end
    end
  end
end
`,
      'vm.cr': `require "./compiler"

module MiniLang
  class VM
    getter globals = Hash(String, Float64).new

    def execute(chunk : BytecodeChunk) : Float64
      stack = [] of Float64
      chunk.code.each do |ins|
        case ins.op
        in .push_const? then stack << ins.operand.as(Float64)
        in .load_var?
          name = ins.operand.as(String)
          stack << (@globals[name]? || raise "Undefined variable '#{name}'")
        in .store_var?
          @globals[ins.operand.as(String)] = stack.pop
        in .neg? then stack << -stack.pop
        in .pop? then stack.pop
        in .add? then b = stack.pop; a = stack.pop; stack << (a + b)
        in .sub? then b = stack.pop; a = stack.pop; stack << (a - b)
        in .mul? then b = stack.pop; a = stack.pop; stack << (a * b)
        in .div? then b = stack.pop; a = stack.pop; stack << (a / b)
        in .pow? then b = stack.pop; a = stack.pop; stack << (a ** b)
        end
      end
      stack.last? || 0.0
    end
  end
end
`,
    },
  },
  {
    id: 'mini_query_engine',
    tier: 'programs',
    category: 'prog_apps',
    label: 'In-Memory Relational Query & Table Engine (3-File)',
    summary: 'Loads JSON tables, executes typed WHERE / GROUP BY / ORDER BY pipelines, and renders ASCII box tables.',
    tags: ['JSON', 'DSL', 'multi-file', 'data'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "json"
require "./table_render"

struct MineralRow
  include JSON::Serializable
  getter name : String
  getter system : String
  getter mohs : Float64
  getter specific_gravity : Float64
  getter locality : String
end

rows = Array(MineralRow).from_json(File.read("minerals.json"))

# Query 1: Filter Mohs >= 5.5, compute density score, sort descending
filtered = rows
  .select { |r| r.mohs >= 5.5 }
  .sort_by { |r| -r.mohs }

puts "=== QUERY 1: SELECT name, system, mohs, locality WHERE mohs >= 5.5 ORDER BY mohs DESC ==="
puts TableRender.format(
  headers: ["Mineral", "System", "Mohs", "SG", "Locality"],
  rows: filtered.map { |r| [r.name, r.system, "%.1f" % r.mohs, "%.2f" % r.specific_gravity, r.locality] }
)

# Query 2: GROUP BY crystal system with COUNT, AVG(mohs), MAX(sg)
grouped = rows.group_by(&.system).map do |sys, list|
  avg_mohs = list.sum(&.mohs) / list.size
  max_sg = list.max_of(&.specific_gravity)
  {sys, list.size, avg_mohs, max_sg}
end.sort_by { |t| {-t[1], t[0]} }

puts "\\n=== QUERY 2: GROUP BY system (COUNT, AVG_MOHS, MAX_SG) ==="
puts TableRender.format(
  headers: ["Crystal System", "Count", "Avg Mohs", "Max SG"],
  rows: grouped.map { |sys, cnt, avg, sg| [sys, cnt.to_s, "%.2f" % avg, "%.2f" % sg] }
)
`,
      'table_render.cr': `module TableRender
  def self.format(headers : Array(String), rows : Array(Array(String))) : String
    widths = headers.map_with_index do |h, col|
      max_cell = rows.max_of? { |r| (r[col]? || "").size } || 0
      Math.max(h.size, max_cell)
    end

    border = "+" + widths.map { |w| "-" * (w + 2) }.join("+") + "+"

    String.build do |io|
      io << border << '\\n'
      io << "| " << headers.map_with_index { |h, i| h.ljust(widths[i]) }.join(" | ") << " |\\n"
      io << border << '\\n'
      rows.each do |row|
        io << "| " << widths.map_with_index { |w, i| (row[i]? || "").ljust(w) }.join(" | ") << " |\\n"
      end
      io << border
    end
  end
end
`,
      'minerals.json': `[
  {"name": "Wavellite",    "system": "Orthorhombic", "mohs": 3.5, "specific_gravity": 2.36, "locality": "Arkansas, USA"},
  {"name": "Lapis Lazuli", "system": "Isometric",    "mohs": 5.5, "specific_gravity": 2.75, "locality": "Badakhshan"},
  {"name": "Citrine",      "system": "Trigonal",     "mohs": 7.0, "specific_gravity": 2.65, "locality": "Minas Gerais"},
  {"name": "Tourmaline",   "system": "Trigonal",     "mohs": 7.5, "specific_gravity": 3.06, "locality": "Pala, CA"},
  {"name": "Topaz",        "system": "Orthorhombic", "mohs": 8.0, "specific_gravity": 3.53, "locality": "Ouro Preto"},
  {"name": "Chrysoberyl",  "system": "Orthorhombic", "mohs": 8.5, "specific_gravity": 3.75, "locality": "Ural Mountains"},
  {"name": "Spinel",       "system": "Isometric",    "mohs": 8.0, "specific_gravity": 3.60, "locality": "Mogok"}
]
`,
    },
  },
  {
    id: 'dag_task_scheduler',
    tier: 'programs',
    category: 'prog_apps',
    label: 'Topological Build DAG & Parallel Fiber Runner',
    summary: 'Resolves task dependencies with Kahn cycle detection and executes ready build levels concurrently via fibers.',
    tags: ['DAG', 'fibers', 'multi-file', 'algorithms'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "wait_group"
require "./dag"

dag = BuildDag.new
dag.add_task("parse_ast", cost_ms: 4)
dag.add_task("resolve_shards", cost_ms: 6)
dag.add_task("type_infer", deps: ["parse_ast", "resolve_shards"], cost_ms: 8)
dag.add_task("monomorphize", deps: ["type_infer"], cost_ms: 6)
dag.add_task("codegen_llvm24", deps: ["monomorphize"], cost_ms: 10)
dag.add_task("pack_vfs", deps: ["resolve_shards"], cost_ms: 5)
dag.add_task("wasm_ld_link", deps: ["codegen_llvm24", "pack_vfs"], cost_ms: 7)
dag.add_task("binaryen_asyncify", deps: ["wasm_ld_link"], cost_ms: 5)

levels = dag.topological_levels
puts "Computed #{levels.size} parallel execution waves (total tasks=#{dag.size}):"

completed = [] of String
mu = Mutex.new

levels.each_with_index do |wave, idx|
  puts "  Wave ##{idx + 1}: [ #{wave.map(&.name).join(", ")} ]"
  WaitGroup.wait do |wg|
    wave.each do |task|
      wg.spawn do
        sleep task.cost_ms.milliseconds
        mu.synchronize { completed << task.name }
      end
    end
  end
end

puts "\\nAll #{completed.size} DAG tasks succeeded cleanly! Final target: #{completed.last}"
`,
      'dag.cr': `record DagTask, name : String, deps : Array(String), cost_ms : Int32

class BuildDag
  @tasks = Hash(String, DagTask).new

  delegate size, to: @tasks

  def add_task(name : String, deps : Array(String) = [] of String, cost_ms : Int32 = 5) : Nil
    @tasks[name] = DagTask.new(name, deps, cost_ms)
  end

  def topological_levels : Array(Array(DagTask))
    in_degree = Hash(String, Int32).new(0)
    dependents = Hash(String, Array(String)).new { |h, k| h[k] = [] of String }

    @tasks.each_value do |t|
      in_degree[t.name] ||= 0
      t.deps.each do |dep|
        raise "Unknown dependency '#{dep}' for '#{t.name}'" unless @tasks.has_key?(dep)
        in_degree[t.name] += 1
        dependents[dep] << t.name
      end
    end

    ready = in_degree.select { |_, deg| deg == 0 }.keys.sort!
    waves = [] of Array(DagTask)
    visited = 0

    until ready.empty?
      waves << ready.map { |n| @tasks[n] }
      visited += ready.size
      next_ready = [] of String
      ready.each do |n|
        dependents[n].each do |child|
          in_degree[child] -= 1
          next_ready << child if in_degree[child] == 0
        end
      end
      ready = next_ready.sort!
    end

    raise "Cycle detected in BuildDag!" if visited != @tasks.size
    waves
  end
end
`,
    },
  },
  {
    id: 'ansi_mandelbrot_explorer',
    tier: 'programs',
    category: 'prog_apps',
    label: '24-Bit TrueColor ANSI Mandelbrot Explorer',
    summary: 'Renders a high-resolution TrueColor Mandelbrot fractal in xterm.js using Unicode half-block pixel pairing.',
    tags: ['TrueColor', 'ansi', 'fractal', 'math'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `# Renders 2 vertical sub-pixels per character cell using '▀' + 24-bit ANSI TrueColor!
WIDTH  = 66
HEIGHT = 32 # 32 pixel rows -> 16 terminal lines
MAX_IT = 48

def mandelbrot_rgb(cx : Float64, cy : Float64) : {Int32, Int32, Int32}
  zx = 0.0
  zy = 0.0
  iter = 0
  while zx * zx + zy * zy <= 4.0 && iter < MAX_IT
    xt = zx * zx - zy * zy + cx
    zy = 2.0 * zx * zy + cy
    zx = xt
    iter += 1
  end
  return {14, 14, 20} if iter == MAX_IT

  t = iter.to_f64 / MAX_IT
  r = (9.0 * (1.0 - t) * t * t * t * 255.0).to_i.clamp(0, 255)
  g = (15.0 * (1.0 - t) * (1.0 - t) * t * t * 255.0).to_i.clamp(0, 255)
  b = (8.5 * (1.0 - t) * (1.0 - t) * (1.0 - t) * t * 255.0).to_i.clamp(0, 255)
  {r, g, b}
end

puts "◆ 24-Bit TrueColor Mandelbrot Set (#{WIDTH}×#{HEIGHT} sub-pixels in xterm.js):"
(0...HEIGHT).step(2) do |py|
  line = String.build do |io|
    (0...WIDTH).each do |px|
      cx = -2.15 + (px.to_f64 / (WIDTH - 1)) * 2.85
      cy_top = -1.12 + (py.to_f64 / (HEIGHT - 1)) * 2.24
      cy_bot = -1.12 + ((py + 1).to_f64 / (HEIGHT - 1)) * 2.24

      rt, gt, bt = mandelbrot_rgb(cx, cy_top)
      rb, gb, bb = mandelbrot_rgb(cx, cy_bot)
      io << "\\e[38;2;#{rt};#{gt};#{bt}m\\e[48;2;#{rb};#{gb};#{bb}m▀"
    end
    io << "\\e[0m"
  end
  puts "  #{line}"
end
`,
    },
  },
  {
    id: 'shard_markd_markdown',
    tier: 'programs',
    category: 'prog_apps',
    label: 'GitHub Shard App: CommonMark Builder (icyleaf/markd)',
    summary: 'Resolves and caches icyleaf/markd via shard.yml in-browser and compiles CommonMark Markdown to HTML.',
    tags: ['shards', 'markd', 'Markdown', 'multi-file'],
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

  // ===========================================================================
  // TIER 03 // WHOLE PROGRAMS & APPS — 11. NETWORKING & VIRTUAL SERVERS (4)
  // ===========================================================================
  {
    id: 'http_ws_server',
    tier: 'programs',
    category: 'prog_servers',
    label: 'Live HTTP & WebSocket Server (:8080)',
    summary: 'Binds a live HTTP::Server + WebSocketHandler on :8080 for interactive requests from the Network tab.',
    tags: ['HTTP::Server', 'WebSocket', 'interactive', 'server'],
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
puts "[HINT] Click the live port chip above or switch to [ NETWORK ] to send HTTP & WebSocket traffic!"
server.listen
`,
    },
  },
  {
    id: 'dual_tcp_udp_interactive',
    tier: 'programs',
    category: 'prog_servers',
    label: 'Live Dual TCP (:9090) & UDP (:9091) KV Server',
    summary: 'Binds both a stateful line-protocol TCP KV server (:9090) and UDP telemetry responder (:9091) for Network tab testing.',
    tags: ['TCPServer', 'UDPSocket', 'interactive', 'server'],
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
  {
    id: 'http_fullstack_roundtrip',
    tier: 'programs',
    category: 'prog_servers',
    label: 'Self-Testing REST + Client + WebSocket Microservice',
    summary: 'Spawns an in-process REST & WebSocket server, exercises GET/POST and WS frames via client fibers, and exits 0.',
    tags: ['HTTP::Client', 'HTTP::Server', 'WebSocket', 'REST'],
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
    tier: 'programs',
    category: 'prog_servers',
    label: 'Multi-Fiber TCP Reverse-Echo & UDP Broker',
    summary: 'Concurrent multi-fiber TCPServer/TCPSocket streams and UDPSocket datagram roundtrips on loopback.',
    tags: ['TCPServer', 'TCPSocket', 'UDPSocket', 'fibers'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "socket"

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

tcp_results = Channel(String).new(3)
["wavellite", "crystal", "asyncify"].each do |word|
  spawn_tcp_client_probe(word, tcp_results)
end

replies = Array.new(3) { tcp_results.receive }.sort!
replies.each { |line| puts "[TCP] #{line}" }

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

  // ===========================================================================
  // TIER 03 // WHOLE PROGRAMS & APPS — 12. TUIS, INTERACTIVE PTY & TERMINAL APPS (4)
  // ===========================================================================
  {
    id: 'opal_tui',
    tier: 'programs',
    category: 'prog_tui',
    label: 'Opal Interactive TEA Dashboard TUI (sol-vin/opal)',
    summary: 'Downloads sol-vin/opal from GitHub and launches a live raw-mode TEA TUI with keyboard, mouse, and resize.',
    tags: ['Opal', 'shards', 'TUI', 'interactive'],
    interactive: true,
    hasShards: true,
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
    id: 'ansi_game_of_life',
    tier: 'programs',
    category: 'prog_tui',
    label: 'Conway’s Game of Life & Sparkline Telemetry',
    summary: 'Simulates a toroidal cellular automaton (R-pentomino + glider) with Unicode sparklines and final board view.',
    tags: ['simulation', 'ansi', 'BitArray', 'algorithms'],
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `class LifeGrid
  getter w : Int32, h : Int32
  @cells : Array(Bool)

  def initialize(@w : Int32, @h : Int32)
    @cells = Array.new(@w * @h, false)
  end

  def set(x : Int32, y : Int32) : Nil
    @cells[(y % @h) * @w + (x % @w)] = true
  end

  def alive?(x : Int32, y : Int32) : Bool
    @cells[(y % @h) * @w + (x % @w)]
  end

  def population : Int32
    @cells.count(&.itself)
  end

  def step! : Nil
    nxt = Array.new(@w * @h, false)
    @h.times do |y|
      @w.times do |x|
        n = 0
        (-1..1).each do |dy|
          (-1..1).each do |dx|
            next if dx == 0 && dy == 0
            n += 1 if alive?(x + dx, y + dy)
          end
        end
        cur = alive?(x, y)
        nxt[y * @w + x] = cur ? (n == 2 || n == 3) : (n == 3)
      end
    end
    @cells = nxt
  end

  def render : String
    String.build do |io|
      @h.times do |y|
        io << "  │"
        @w.times do |x|
          io << (alive?(x, y) ? "\\e[32m██\\e[0m" : " ·")
        end
        io << "│\\n"
      end
    end
  end
end

grid = LifeGrid.new(22, 12)
# Seed an R-pentomino + a Glider on the toroidal lattice
[{10, 5}, {11, 5}, {9, 6}, {10, 6}, {10, 7}].each { |x, y| grid.set(x, y) }
[{2, 1}, {3, 2}, {1, 3}, {2, 3}, {3, 3}].each { |x, y| grid.set(x, y) }

history = [grid.population]
36.times do
  grid.step!
  history << grid.population
end

ticks = "▁▂▃▄▅▆▇█"
lo, hi = history.minmax
spark = history.map do |v|
  idx = hi == lo ? 0 : ((v - lo) * (ticks.size - 1)) // (hi - lo)
  ticks[idx]
end.join

puts "◆ Toroidal Conway's Game of Life (36 generations, pop #{history.first} -> #{history.last}, peak=#{hi}):"
puts "  Sparkline: \\e[36m#{spark}\\e[0m\\n"
puts grid.render
`,
    },
  },
  {
    id: 'repl_script_calculator',
    tier: 'programs',
    category: 'prog_tui',
    label: 'Scriptable PTY Engineering Calculator & REPL',
    summary: 'Evaluates pre-seeded STDIN math/register commands or runs as a live interactive terminal REPL when STDIN is empty.',
    tags: ['STDIN', 'PTY', 'REPL', 'math'],
    entry: 'main.cr',
    stdin: 'set r = 6.371e6\nset g = 9.80665\nsqrt(2 * g * r)\nsin(pi / 6) + cos(pi / 3)\nvars\nquit\n',
    files: {
      'main.cr': `# Clear [ INPUT / ARGV ] -> STDIN before clicking [ RUN ] to type live commands in the terminal!
vars = {"pi" => Math::PI, "e" => Math::E}

def eval_atom(tok : String, vars : Hash(String, Float64)) : Float64
  t = tok.strip
  if m = /^(sqrt|sin|cos|ln)\\((.+)\\)$/.match(t)
    arg = eval_sum(m[2], vars)
    return case m[1]
    when "sqrt" then Math.sqrt(arg)
    when "sin"  then Math.sin(arg)
    when "cos"  then Math.cos(arg)
    else             Math.log(arg)
    end
  end
  t.to_f64? || vars[t]? || raise "Unknown symbol '#{t}'"
end

def eval_term(expr : String, vars : Hash(String, Float64)) : Float64
  parts = [] of String
  ops = [] of Char
  depth = 0
  start = 0
  expr.each_char_with_index do |c, i|
    depth += 1 if c == '('
    depth -= 1 if c == ')'
    if depth == 0 && (c == '*' || c == '/')
      parts << expr[start...i]
      ops << c
      start = i + 1
    end
  end
  parts << expr[start..]
  acc = eval_atom(parts[0], vars)
  ops.each_with_index do |op, idx|
    rhs = eval_atom(parts[idx + 1], vars)
    acc = op == '*' ? acc * rhs : acc / rhs
  end
  acc
end

def eval_sum(expr : String, vars : Hash(String, Float64)) : Float64
  parts = [] of String
  ops = [] of Char
  depth = 0
  start = 0
  expr.each_char_with_index do |c, i|
    depth += 1 if c == '('
    depth -= 1 if c == ')'
    if depth == 0 && i > start && (c == '+' || c == '-') && expr[i - 1] != 'e'
      parts << expr[start...i]
      ops << c
      start = i + 1
    end
  end
  parts << expr[start..]
  acc = eval_term(parts[0], vars)
  ops.each_with_index do |op, idx|
    rhs = eval_term(parts[idx + 1], vars)
    acc = op == '+' ? acc + rhs : acc - rhs
  end
  acc
end

puts "◆ Wavellite PTY Engineering Calculator (commands: set x = expr | vars | quit)"
while line = STDIN.gets
  cmd = line.strip
  next if cmd.empty?
  puts "calc> #{cmd}"
  break if cmd == "quit" || cmd == "exit"
  begin
    if cmd == "vars"
      puts "  registers: #{vars.map { |k, v| "#{k}=#{v.round(5)}" }.join(", ")}"
    elsif m = /^set\\s+([a-zA-Z_]\\w*)\\s*=\\s*(.+)$/.match(cmd)
      val = eval_sum(m[2], vars)
      vars[m[1]] = val
      puts "  #{m[1]} := #{val}"
    else
      val = eval_sum(cmd, vars)
      vars["ans"] = val
      puts "  = #{val.round(6)}"
    end
  rescue ex
    puts "  [err] #{ex.message}"
  end
end
`,
    },
  },
  {
    id: 'stdin_stats',
    tier: 'programs',
    category: 'prog_tui',
    label: 'STDIN Stream & Interactive PTY Histogram',
    summary: 'Processes pre-seeded STDIN numbers or reads live cooked-mode terminal lines until EOF ([ EOF ] / Ctrl+D).',
    tags: ['STDIN', 'PTY', 'statistics', 'CLI'],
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

  // ===========================================================================
  // TIER 04 // WHOLE PROGRAMS & APPS — 16. RAYLIB & FRAMEBUFFER GRAPHICS (6)
  // ===========================================================================
  {
    id: 'raylib_drawing_zoo',
    tier: 'programs',
    category: 'prog_framebuffer',
    label: 'Raylib 2D Drawing Functions Zoo (sol-vin/raylib-cr)',
    summary: '5-page interactive showcase of Raylib 6.0 2D primitives: lines, splines, circles, rings, rounded/gradient rects, polygons, additive blending, and scissor clipping.',
    tags: ['Raylib', 'framebuffer', '2D', 'graphics', 'shards'],
    framebuffer: true,
    interactive: true,
    hasShards: true,
    features: { framebuffer: true, output: true, network: false, input: false },
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_raylib_zoo
version: 0.1.0

dependencies:
  raylib-cr:
    github: sol-vin/raylib-cr
    branch: wasm

wavellite:
  features:
    framebuffer: true
    output: true
    network: false
    input: false
`,
      'main.cr': `require "raylib-cr"

WIDTH  = 800
HEIGHT = 480
PAGES  = ["1: LINES & SPLINES", "2: CIRCLES & RINGS", "3: RECTS & GRADIENTS", "4: POLYS & TRIS", "5: BLEND & SCISSOR"]

def col(r : Int32, g : Int32, b : Int32, a : Int32 = 255) : Raylib::Color
  Raylib::Color.new(r: r.to_u8, g: g.to_u8, b: b.to_u8, a: a.to_u8)
end

def vec2(x : Number, y : Number) : Raylib::Vector2
  Raylib::Vector2.new(x: x.to_f32, y: y.to_f32)
end

def rect(x : Number, y : Number, w : Number, h : Number) : Raylib::Rectangle
  Raylib::Rectangle.new(x: x.to_f32, y: y.to_f32, width: w.to_f32, height: h.to_f32)
end

Raylib.init_window(WIDTH, HEIGHT, "Wavellite // Raylib 2D Drawing Functions Zoo")
Raylib.set_target_fps(60)

page = 0
paused = false
t = 0.0_f32
frames = 0

puts "Raylib 2D Drawing Zoo ready (#{WIDTH}x#{HEIGHT}) — keys [1-5] or [Left/Right] switch pages, [Space] pause, [Q] quit."

until Raylib.close_window?
  break if Raylib.key_pressed?(Raylib::KeyboardKey::Q)

  paused = !paused if Raylib.key_pressed?(Raylib::KeyboardKey::Space)
  page = (page - 1) % PAGES.size if Raylib.key_pressed?(Raylib::KeyboardKey::Left)
  page = (page + 1) % PAGES.size if Raylib.key_pressed?(Raylib::KeyboardKey::Right)
  5.times do |idx|
    if Raylib.key_pressed?(Raylib::KeyboardKey::One.value + idx)
      page = idx
    end
  end

  mouse = Raylib.get_mouse_position
  if Raylib.mouse_button_pressed?(Raylib::MouseButton::Left)
    PAGES.size.times do |idx|
      tab_rec = rect(14 + idx * 155, 42, 149, 26)
      page = idx if Raylib.check_collision_point_rec?(mouse, tab_rec)
    end
  end

  t += Raylib.get_frame_time unless paused
  frames += 1

  bg = col(13, 17, 23)
  panel = col(21, 27, 36)
  border = col(48, 62, 79)
  accent = col(56, 189, 248)
  emerald = col(52, 211, 153)
  amber = col(251, 191, 36)
  coral = col(248, 113, 113)
  violet = col(167, 139, 250)

  Raylib.begin_drawing
  Raylib.clear_background(bg)

  Raylib.draw_rectangle(0, 0, WIDTH, 76, col(17, 22, 30))
  Raylib.draw_line(0, 76, WIDTH, 76, border)
  Raylib.draw_text("WAVELLITE // RAYLIB 6.0 2D DRAWING ZOO", 16, 12, 18, accent)
  Raylib.draw_fps(WIDTH - 96, 12)

  PAGES.each_with_index do |title, idx|
    active = idx == page
    tr = rect(14 + idx * 155, 42, 149, 26)
    Raylib.draw_rectangle_rounded(tr, 0.25_f32, 6, active ? col(28, 56, 78) : panel)
    Raylib.draw_rectangle_rounded_lines_ex(tr, 0.25_f32, 6, 1.5_f32, active ? accent : border)
    Raylib.draw_text(title, (tr.x + 8).to_i, (tr.y + 7).to_i, 11, active ? Raylib::RAYWHITE : col(148, 163, 184))
  end

  case page
  when 0
    Raylib.draw_text("DrawLine / DrawLineEx / DrawLineDashed / DrawLineBezier", 24, 92, 16, Raylib::RAYWHITE)
    8.times do |i|
      y = 124 + i * 12
      Raylib.draw_line(28, y, 230, y + (Math.sin(t * 2.0 + i * 0.5) * 14).to_i, col(56, 189, 248, 110 + i * 18))
    end
    Raylib.draw_line_ex(vec2(260, 128), vec2(480, 175), 5.0_f32, emerald)
    Raylib.draw_line_dashed(vec2(260, 195), vec2(480, 195), 12, 6, amber)
    Raylib.draw_line_bezier(vec2(520, 125), vec2(760, 205 + Math.sin(t * 1.8) * 24), 4.0_f32, coral)

    Raylib.draw_text("DrawSplineCatmullRom / DrawSplineBasis", 24, 246, 16, Raylib::RAYWHITE)
    pts = StaticArray(Raylib::Vector2, 6).new do |i|
      px = 45.0_f32 + i * 140.0_f32
      py = 340.0_f32 + Math.sin(t * 2.2_f32 + i * 0.9_f32).to_f32 * 48.0_f32
      vec2(px, py)
    end
    Raylib.draw_spline_catmull_rom(pts.to_unsafe, pts.size, 4.0_f32, accent)
    pts_basis = StaticArray(Raylib::Vector2, 6).new do |i|
      vec2(pts[i].x, pts[i].y + 42.0_f32)
    end
    Raylib.draw_spline_basis(pts_basis.to_unsafe, pts_basis.size, 3.0_f32, violet)
    pts.each { |pt| Raylib.draw_circle_v(pt, 5.5_f32, amber) }
  when 1
    sweep = 220.0_f32 + Math.sin(t * 1.6_f32).to_f32 * 95.0_f32
    Raylib.draw_text("DrawCircle & Gradient", 44, 96, 15, Raylib::RAYWHITE)
    Raylib.draw_circle(95, 190, 54.0_f32, emerald)
    Raylib.draw_circle_lines(95, 190, 62.0_f32, Raylib::RAYWHITE)
    Raylib.draw_circle_gradient(vec2(230, 190), 58.0_f32, amber, col(180, 38, 90, 40))

    Raylib.draw_text("DrawCircleSector & Lines", 340, 96, 15, Raylib::RAYWHITE)
    Raylib.draw_circle_sector(vec2(430, 190), 62.0_f32, 0.0_f32, sweep, 36, accent)
    Raylib.draw_circle_sector_lines(vec2(430, 190), 68.0_f32, 0.0_f32, sweep, 36, Raylib::RAYWHITE)

    Raylib.draw_text("DrawRing & DrawRingLines", 565, 96, 15, Raylib::RAYWHITE)
    Raylib.draw_ring(vec2(665, 190), 32.0_f32, 64.0_f32, -90.0_f32, -90.0_f32 + sweep, 40, violet)
    Raylib.draw_ring_lines(vec2(665, 190), 28.0_f32, 68.0_f32, 0.0_f32, 360.0_f32, 40, border)

    Raylib.draw_text("Concentric Harmonic Ring Array", 44, 294, 15, Raylib::RAYWHITE)
    9.times do |i|
      cx = 76.0_f32 + i * 80.0_f32
      ang = (t * 75.0_f32 + i * 32.0_f32) % 360.0_f32
      Raylib.draw_ring(vec2(cx, 372), 16.0_f32, 30.0_f32, ang, ang + 250.0_f32, 24, col(56 + i * 20, 210 - i * 14, 235))
    end
  when 2
    Raylib.draw_text("Rectangles, Rounded Corners & Multi-Corner Gradients", 24, 96, 16, Raylib::RAYWHITE)
    Raylib.draw_rectangle(36, 134, 150, 96, panel)
    Raylib.draw_rectangle_lines_ex(rect(36, 134, 150, 96), 3.0_f32, accent)

    round = 0.25_f32 + (Math.sin(t * 2.0_f32).to_f32 + 1.0_f32) * 0.25_f32
    Raylib.draw_rectangle_rounded(rect(216, 134, 165, 96), round, 12, col(32, 74, 68))
    Raylib.draw_rectangle_rounded_lines_ex(rect(216, 134, 165, 96), round, 12, 2.5_f32, emerald)

    Raylib.draw_rectangle_gradient_h(412, 134, 165, 96, accent, violet)
    Raylib.draw_rectangle_gradient_ex(rect(605, 134, 160, 96), emerald, accent, violet, coral)

    Raylib.draw_text("DrawRectanglePro (Rotating Pivot Lattice)", 24, 266, 16, Raylib::RAYWHITE)
    7.times do |i|
      cx = 92.0_f32 + i * 102.0_f32
      rot = t * 55.0_f32 + i * 18.0_f32
      Raylib.draw_rectangle_pro(rect(cx, 362, 62, 62), vec2(31, 31), rot, col(60 + i * 26, 170, 245 - i * 20, 220))
    end
  when 3
    Raylib.draw_text("DrawTriangle / DrawTriangleFan / DrawPoly / DrawPolyLinesEx", 24, 96, 16, Raylib::RAYWHITE)
    wobble = Math.sin(t * 2.4_f32).to_f32 * 14.0_f32
    v1 = vec2(120, 130 + wobble)
    v2 = vec2(48, 248)
    v3 = vec2(192, 248)
    Raylib.draw_triangle(v1, v2, v3, col(46, 134, 193))
    Raylib.draw_triangle_lines(v1, v2, v3, Raylib::RAYWHITE)

    fan = StaticArray(Raylib::Vector2, 8).new do |i|
      if i == 0
        vec2(330, 192)
      else
        a = (i - 1) * (Math::PI / 3.0) + t * 0.8
        vec2(330 + Math.cos(a) * 64, 192 + Math.sin(a) * 64)
      end
    end
    Raylib.draw_triangle_fan(fan.to_unsafe, fan.size, emerald)

    Raylib.draw_poly(vec2(540, 192), 6, 62.0_f32, t * 35.0_f32, violet)
    Raylib.draw_poly_lines_ex(vec2(695, 192), 8, 62.0_f32, -t * 35.0_f32, 4.0_f32, amber)

    (3..8).each_with_index do |sides, idx|
      cx = 95.0_f32 + idx * 122.0_f32
      Raylib.draw_poly(vec2(cx, 360), sides, 42.0_f32, t * 40.0_f32, col(45 + idx * 32, 195 - idx * 15, 230, 200))
      Raylib.draw_poly_lines_ex(vec2(cx, 360), sides, 46.0_f32, -t * 25.0_f32, 2.0_f32, Raylib::RAYWHITE)
      Raylib.draw_text("#{sides}-gon", (cx - 18).to_i, 414, 13, col(180, 194, 210))
    end
  else
    Raylib.draw_text("BeginBlendMode(Additive)", 48, 96, 16, Raylib::RAYWHITE)
    Raylib.begin_blend_mode(Raylib::BlendMode::Additive.value)
    [
      {col(240, 70, 90, 190), 0.0_f32},
      {col(60, 220, 140, 190), 2.094_f32},
      {col(65, 150, 250, 190), 4.188_f32},
      {col(245, 190, 55, 170), 3.141_f32},
    ].each do |orb_col, phase|
      ox = 195.0_f32 + Math.cos(t * 1.7_f32 + phase).to_f32 * 44.0_f32
      oy = 265.0_f32 + Math.sin(t * 2.1_f32 + phase).to_f32 * 38.0_f32
      Raylib.draw_circle_gradient(vec2(ox, oy), 78.0_f32, orb_col, col(0, 0, 0, 0))
    end
    Raylib.end_blend_mode

    Raylib.draw_text("BeginScissorMode (Animated Clipping Window)", 418, 96, 16, Raylib::RAYWHITE)
    clip_box = rect(418, 128, 344, 290)
    Raylib.draw_rectangle_lines_ex(clip_box, 1.5_f32, border)
    sx = (445 + (Math.sin(t * 1.5) + 1.0) * 70).to_i
    sy = (152 + (Math.cos(t * 1.9) + 1.0) * 52).to_i
    Raylib.begin_scissor_mode(sx, sy, 160, 130)
    Raylib.draw_rectangle(418, 128, 344, 290, col(20, 42, 62))
    14.times do |row|
      Raylib.draw_line(418, 136 + row * 22, 762, 136 + row * 22, col(56, 189, 248, 95))
      Raylib.draw_text("SCISSOR CLIPPED LAYER // WAVELLITE", 434, 140 + row * 22, 13, emerald)
    end
    Raylib.end_scissor_mode
    Raylib.draw_rectangle_lines(sx, sy, 160, 130, amber)
  end

  Raylib.draw_rectangle(0, HEIGHT - 28, WIDTH, 28, col(17, 22, 30))
  Raylib.draw_text("Keys: [1-5] / [Left/Right] Page  |  [Click Tabs]  |  [Space] #{paused ? "Resume" : "Pause"}  |  [Q] Quit", 16, HEIGHT - 20, 13, col(148, 163, 184))

  Raylib.end_drawing
end

Raylib.close_window
puts "Raylib 2D Drawing Zoo exited cleanly after #{frames} frames."
`,
    },
  },
  {
    id: 'raylib_camera_particles',
    tier: 'programs',
    category: 'prog_framebuffer',
    label: '2D Camera, Procedural Textures & Particle Collisions',
    summary: 'Generates an in-memory checkerboard texture, tracks world-space mouse coordinates via Camera2D pan/zoom, and simulates additive particles rebounding off obstacles.',
    tags: ['Raylib', 'framebuffer', 'Camera2D', 'particles', 'collisions'],
    framebuffer: true,
    interactive: true,
    hasShards: true,
    features: { framebuffer: true, output: true, network: false, input: false },
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_raylib_camera2d
version: 0.1.0

dependencies:
  raylib-cr:
    github: sol-vin/raylib-cr
    branch: wasm

wavellite:
  features:
    framebuffer: true
    output: true
    network: false
    input: false
`,
      'main.cr': `require "raylib-cr"

WIDTH  = 800
HEIGHT = 480

struct Particle
  property pos : Raylib::Vector2
  property vel : Raylib::Vector2
  property radius : Float32
  property life : Float32
  property hue_col : Raylib::Color

  def initialize(@pos, @vel, @radius, @life, @hue_col)
  end
end

def vec2(x : Number, y : Number) : Raylib::Vector2
  Raylib::Vector2.new(x: x.to_f32, y: y.to_f32)
end

def col(r : Int32, g : Int32, b : Int32, a : Int32 = 255) : Raylib::Color
  Raylib::Color.new(r: r.to_u8, g: g.to_u8, b: b.to_u8, a: a.to_u8)
end

Raylib.init_window(WIDTH, HEIGHT, "Wavellite // 2D Camera, Procedural Texture & Collisions")
Raylib.set_target_fps(60)

grid_img = Raylib.gen_image_checked(512, 512, 32, 32, col(18, 25, 35), col(24, 34, 48))
grid_tex = Raylib.load_texture_from_image(grid_img)
Raylib.unload_image(grid_img)

camera = Raylib::Camera2D.new(
  offset: vec2(WIDTH / 2.0, HEIGHT / 2.0),
  target: vec2(0, 0),
  rotation: 0.0_f32,
  zoom: 1.0_f32
)

obstacles = [
  Raylib::Rectangle.new(x: -220.0_f32, y: -110.0_f32, width: 120.0_f32, height: 70.0_f32),
  Raylib::Rectangle.new(x: 90.0_f32, y: -130.0_f32, width: 140.0_f32, height: 80.0_f32),
  Raylib::Rectangle.new(x: -70.0_f32, y: 75.0_f32, width: 160.0_f32, height: 64.0_f32),
]

particles = Array(Particle).new(256)
probe_radius = 28.0_f32
rng = Random::PCG32.new(0x5017_u64)
frames = 0

puts "2D Camera & Particle Collider ready — Move mouse, WASD/Arrows pan, Wheel zoom, [R] reset, [Q] quit."

until Raylib.close_window?
  break if Raylib.key_pressed?(Raylib::KeyboardKey::Q)
  dt = Raylib.get_frame_time.clamp(0.001_f32, 0.05_f32)
  frames += 1

  pan_speed = 260.0_f32 * dt / camera.zoom
  camera.target.x -= pan_speed if Raylib.key_down?(Raylib::KeyboardKey::A) || Raylib.key_down?(Raylib::KeyboardKey::Left)
  camera.target.x += pan_speed if Raylib.key_down?(Raylib::KeyboardKey::D) || Raylib.key_down?(Raylib::KeyboardKey::Right)
  camera.target.y -= pan_speed if Raylib.key_down?(Raylib::KeyboardKey::W) || Raylib.key_down?(Raylib::KeyboardKey::Up)
  camera.target.y += pan_speed if Raylib.key_down?(Raylib::KeyboardKey::S) || Raylib.key_down?(Raylib::KeyboardKey::Down)

  wheel = Raylib.get_mouse_wheel_move
  if wheel != 0.0_f32
    camera.zoom = (camera.zoom + wheel * 0.12_f32).clamp(0.45_f32, 2.75_f32)
  end
  if Raylib.key_pressed?(Raylib::KeyboardKey::R)
    camera.target = vec2(0, 0)
    camera.zoom = 1.0_f32
  end

  world_mouse = Raylib.get_screen_to_world_2d(Raylib.get_mouse_position, camera)
  burst = Raylib.mouse_button_down?(Raylib::MouseButton::Left) ? 6 : 2
  burst.times do
    ang = rng.rand(1.0_f32) * (Math::PI.to_f32 * 2.0_f32)
    spd = 45.0_f32 + rng.rand(1.0_f32) * 145.0_f32
    c = col(56 + rng.rand(180), 170 + rng.rand(80), 245, 230)
    particles << Particle.new(
      world_mouse,
      vec2(Math.cos(ang) * spd, Math.sin(ang) * spd),
      3.5_f32 + rng.rand(1.0_f32) * 4.5_f32,
      1.0_f32,
      c
    )
  end

  particles.reject! { |pt| pt.life <= 0.0_f32 }
  particles.size.times do |idx|
    pt = particles[idx]
    nx = pt.pos.x + pt.vel.x * dt
    ny = pt.pos.y + pt.vel.y * dt
    vx = pt.vel.x
    vy = pt.vel.y + 90.0_f32 * dt
    obstacles.each do |obs|
      if Raylib.check_collision_circle_rec?(vec2(nx, ny), pt.radius, obs)
        vy = -vy.abs * 0.78_f32
        ny = obs.y - pt.radius
      end
    end
    pt.pos = vec2(nx, ny)
    pt.vel = vec2(vx, vy)
    pt.life -= dt * 0.85_f32
    particles[idx] = pt
  end

  Raylib.begin_drawing
  Raylib.clear_background(col(11, 15, 22))

  Raylib.begin_mode_2d(camera)
  (-1..1).each do |ty|
    (-1..1).each do |tx|
      Raylib.draw_texture(grid_tex, tx * 512 - 256, ty * 512 - 256, Raylib::WHITE)
    end
  end

  hit_count = 0
  obstacles.each do |obs|
    colliding = Raylib.check_collision_circle_rec?(world_mouse, probe_radius, obs)
    hit_count += 1 if colliding
    fill = colliding ? col(96, 36, 55, 220) : col(28, 44, 62, 210)
    rim = colliding ? col(248, 113, 113) : col(56, 189, 248)
    Raylib.draw_rectangle_rounded(obs, 0.18_f32, 8, fill)
    Raylib.draw_rectangle_rounded_lines_ex(obs, 0.18_f32, 8, 2.5_f32, rim)
  end

  Raylib.begin_blend_mode(Raylib::BlendMode::Additive.value)
  particles.each do |pt|
    alpha = (pt.life.clamp(0.0_f32, 1.0_f32) * 235.0_f32).to_u8
    c = Raylib::Color.new(r: pt.hue_col.r, g: pt.hue_col.g, b: pt.hue_col.b, a: alpha)
    Raylib.draw_circle_v(pt.pos, pt.radius, c)
  end
  Raylib.end_blend_mode

  probe_col = hit_count > 0 ? col(248, 113, 113) : col(52, 211, 153)
  Raylib.draw_circle_lines_v(world_mouse, probe_radius, probe_col)
  Raylib.draw_circle_v(world_mouse, 4.0_f32, probe_col)
  Raylib.end_mode_2d

  Raylib.draw_rectangle(12, 12, 420, 68, col(15, 20, 28, 225))
  Raylib.draw_rectangle_lines(12, 12, 420, 68, col(52, 68, 88))
  Raylib.draw_text("CAMERA2D + COLLISIONS // Particles: #{particles.size}  Hits: #{hit_count}", 24, 22, 15, col(56, 189, 248))
  Raylib.draw_text("WASD/Arrows: Pan | Wheel: Zoom (#{camera.zoom.round(2)}x) | Click: Burst | [R] Reset | [Q] Quit", 24, 48, 12, col(168, 182, 198))
  Raylib.draw_fps(WIDTH - 92, 16)
  Raylib.end_drawing
end

Raylib.unload_texture(grid_tex)
Raylib.close_window
puts "2D Camera & Particle Collider exited after #{frames} frames."
`,
    },
  },
  {
    id: 'raylib_3d_orbital_scene',
    tier: 'programs',
    category: 'prog_framebuffer',
    label: 'Raylib 3D Orbit Camera, Procedural Torus & Ray Picking',
    summary: '3D perspective scene with a generated torus mesh, orbiting satellite cubes, wireframe overlays, and mouse ray-box collision picking.',
    tags: ['Raylib', 'framebuffer', '3D', 'Camera3D', 'raycasting'],
    framebuffer: true,
    interactive: true,
    hasShards: true,
    features: { framebuffer: true, output: true, network: false, input: false },
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_raylib_3d
version: 0.1.0

dependencies:
  raylib-cr:
    github: sol-vin/raylib-cr
    branch: wasm

wavellite:
  features:
    framebuffer: true
    output: true
    network: false
    input: false
`,
      'main.cr': `require "raylib-cr"

WIDTH  = 800
HEIGHT = 480

def vec3(x : Number, y : Number, z : Number) : Raylib::Vector3
  Raylib::Vector3.new(x: x.to_f32, y: y.to_f32, z: z.to_f32)
end

def col(r : Int32, g : Int32, b : Int32, a : Int32 = 255) : Raylib::Color
  Raylib::Color.new(r: r.to_u8, g: g.to_u8, b: b.to_u8, a: a.to_u8)
end

Raylib.init_window(WIDTH, HEIGHT, "Wavellite // Raylib 3D Meshes, Orbit Camera & Ray Picking")
Raylib.set_target_fps(60)

torus_mesh = Raylib.gen_mesh_torus(0.42_f32, 1.55_f32, 20, 36)
torus_model = Raylib.load_model_from_mesh(torus_mesh)

yaw = 0.65_f32
pitch = 0.42_f32
dist = 8.4_f32
t = 0.0_f32
selected_idx = -1
frames = 0

puts "Raylib 3D Orbital Scene ready — Drag mouse or Arrow keys to orbit, Wheel to zoom, Hover/Click cubes to pick, [Q] quit."

until Raylib.close_window?
  break if Raylib.key_pressed?(Raylib::KeyboardKey::Q)
  dt = Raylib.get_frame_time
  t += dt
  frames += 1

  if Raylib.mouse_button_down?(Raylib::MouseButton::Right) || Raylib.mouse_button_down?(Raylib::MouseButton::Left)
    delta = Raylib.get_mouse_delta
    yaw -= delta.x * 0.008_f32
    pitch = (pitch + delta.y * 0.008_f32).clamp(0.12_f32, 1.35_f32)
  end
  yaw -= 1.6_f32 * dt if Raylib.key_down?(Raylib::KeyboardKey::Left)
  yaw += 1.6_f32 * dt if Raylib.key_down?(Raylib::KeyboardKey::Right)
  pitch = (pitch + 1.1_f32 * dt).clamp(0.12_f32, 1.35_f32) if Raylib.key_down?(Raylib::KeyboardKey::Up)
  pitch = (pitch - 1.1_f32 * dt).clamp(0.12_f32, 1.35_f32) if Raylib.key_down?(Raylib::KeyboardKey::Down)

  wheel = Raylib.get_mouse_wheel_move
  dist = (dist - wheel * 0.65_f32).clamp(4.2_f32, 15.0_f32) if wheel != 0.0_f32

  cam_pos = vec3(
    Math.cos(pitch) * Math.sin(yaw) * dist,
    Math.sin(pitch) * dist + 1.1,
    Math.cos(pitch) * Math.cos(yaw) * dist
  )
  camera = Raylib::Camera3D.new(
    position: cam_pos,
    target: vec3(0, 0.7, 0),
    up: vec3(0, 1, 0),
    fovy: 46.0_f32,
    projection: Raylib::CameraProjection::Perspective.value
  )

  ray = Raylib.get_screen_to_world_ray(Raylib.get_mouse_position, camera)
  hovered_idx = -1
  best_dist = Float32::MAX

  satellites = StaticArray(Raylib::Vector3, 4).new do |i|
    ang = t * 0.85_f32 + i * (Math::PI.to_f32 * 0.5_f32)
    vec3(Math.cos(ang) * 3.1_f32, 0.75_f32 + Math.sin(t * 2.0_f32 + i) * 0.35_f32, Math.sin(ang) * 3.1_f32)
  end

  satellites.each_with_index do |pos, idx|
    box = Raylib::BoundingBox.new(
      min: vec3(pos.x - 0.55_f32, pos.y - 0.55_f32, pos.z - 0.55_f32),
      max: vec3(pos.x + 0.55_f32, pos.y + 0.55_f32, pos.z + 0.55_f32)
    )
    hit = Raylib.get_ray_collision_box(ray, box)
    if hit.hit && hit.distance < best_dist
      best_dist = hit.distance
      hovered_idx = idx
    end
  end
  if hovered_idx >= 0 && Raylib.mouse_button_pressed?(Raylib::MouseButton::Left)
    selected_idx = hovered_idx
  end

  Raylib.begin_drawing
  Raylib.clear_background(col(12, 16, 23))

  Raylib.begin_mode_3d(camera)
  Raylib.draw_grid(16, 1.0_f32)

  axis = vec3(0.45, 1.0, 0.25)
  Raylib.draw_model_ex(torus_model, vec3(0, 1.15, 0), axis, t * 48.0_f32, vec3(1, 1, 1), col(38, 128, 184))
  Raylib.draw_model_wires_ex(torus_model, vec3(0, 1.15, 0), axis, t * 48.0_f32, vec3(1.01, 1.01, 1.01), col(125, 211, 252))
  Raylib.draw_sphere(vec3(0, 1.15, 0), 0.48_f32, col(52, 211, 153))
  Raylib.draw_sphere_wires(vec3(0, 1.15, 0), 0.52_f32, 10, 12, Raylib::RAYWHITE)

  satellites.each_with_index do |pos, idx|
    is_hov = idx == hovered_idx
    is_sel = idx == selected_idx
    c_fill = is_sel ? col(251, 191, 36) : (is_hov ? col(248, 113, 113) : col(88, 108, 228))
    Raylib.draw_cylinder(vec3(pos.x, 0.0, pos.z), 0.12_f32, 0.18_f32, pos.y, 12, col(42, 56, 74))
    Raylib.draw_cube(pos, 0.95_f32, 0.95_f32, 0.95_f32, c_fill)
    Raylib.draw_cube_wires(pos, 1.02_f32, 1.02_f32, 1.02_f32, Raylib::RAYWHITE)
  end

  Raylib.end_mode_3d

  Raylib.draw_rectangle(12, 12, 470, 68, col(16, 22, 31, 225))
  Raylib.draw_rectangle_lines(12, 12, 470, 68, col(52, 68, 88))
  status = hovered_idx >= 0 ? "Hovering Node ##{hovered_idx + 1}" : (selected_idx >= 0 ? "Selected Node ##{selected_idx + 1}" : "Hover a satellite cube to ray-pick")
  Raylib.draw_text("RAYLIB 3D ORBIT + RAY PICKING // #{status}", 24, 22, 15, col(56, 189, 248))
  Raylib.draw_text("Drag / Arrows: Orbit  |  Wheel: Zoom  |  Click Cube: Select  |  [Q] Quit", 24, 48, 12, col(168, 182, 198))
  Raylib.draw_fps(WIDTH - 92, 16)
  Raylib.end_drawing
end

Raylib.unload_model(torus_model)
Raylib.close_window
puts "Raylib 3D Orbital Scene exited after #{frames} frames."
`,
    },
  },
  {
    id: 'raylib_raygui_workbench',
    tier: 'programs',
    category: 'prog_framebuffer',
    label: 'Raygui 5.0 Immediate-Mode UI & RAudio Chord Synth',
    summary: 'Combines Raygui 5.0 sliders, checkboxes, buttons, and HSV color picker with procedural 16-bit PCM RAudio WebAudio chord synthesis.',
    tags: ['Raylib', 'Raygui', 'RAudio', 'framebuffer', 'GUI'],
    framebuffer: true,
    interactive: true,
    hasShards: true,
    features: { framebuffer: true, output: true, network: false, input: false },
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_raygui_workbench
version: 0.1.0

dependencies:
  raylib-cr:
    github: sol-vin/raylib-cr
    branch: wasm

wavellite:
  features:
    framebuffer: true
    output: true
    network: false
    input: false
`,
      'main.cr': `require "raylib-cr"
require "raylib-cr/raygui"
require "raylib-cr/audio"

WIDTH  = 800
HEIGHT = 480

def rect(x : Number, y : Number, w : Number, h : Number) : Raylib::Rectangle
  Raylib::Rectangle.new(x: x.to_f32, y: y.to_f32, width: w.to_f32, height: h.to_f32)
end

def vec2(x : Number, y : Number) : Raylib::Vector2
  Raylib::Vector2.new(x: x.to_f32, y: y.to_f32)
end

def col(r : Int32, g : Int32, b : Int32, a : Int32 = 255) : Raylib::Color
  Raylib::Color.new(r: r.to_u8, g: g.to_u8, b: b.to_u8, a: a.to_u8)
end

def synth_tone_sound(freq_hz : Float64, duration_sec : Float64 = 0.28) : RAudio::Sound
  sample_rate = 44100
  frames = (sample_rate * duration_sec).to_i
  pcm = Slice(Int16).new(frames) do |i|
    t = i.to_f64 / sample_rate
    env = Math.exp(-t * 8.5) * (1.0 - Math.exp(-t * 140.0))
    sig = Math.sin(2.0 * Math::PI * freq_hz * t) * 0.72 +
          Math.sin(2.0 * Math::PI * (freq_hz * 2.0) * t) * 0.20 +
          Math.sin(2.0 * Math::PI * (freq_hz * 3.0) * t) * 0.08
    (sig * env * 24000.0).clamp(-32767.0, 32767.0).to_i16
  end
  wave = RAudio::Wave.new(
    frame_count: frames.to_u32,
    sample_rate: sample_rate.to_u32,
    sample_size: 16_u32,
    channels: 1_u32,
    data: pcm.to_unsafe.as(Void*)
  )
  RAudio.load_sound_from_wave(wave)
end

Raylib.init_window(WIDTH, HEIGHT, "Wavellite // Raygui 5.0 Workbench & RAudio Synth")
RAudio.init_audio_device
Raylib.set_target_fps(60)

notes = [
  {"C4 (261 Hz)", synth_tone_sound(261.63)},
  {"E4 (329 Hz)", synth_tone_sound(329.63)},
  {"G4 (392 Hz)", synth_tone_sound(392.00)},
  {"C5 (523 Hz)", synth_tone_sound(523.25)},
]

speed = 1.4_f32
radius = 115.0_f32
sides_f = 6.0_f32
pitch = 1.0_f32
wireframe = true
additive = true
tint = col(56, 189, 248, 230)
phase = 0.0_f32
frames = 0

puts "Raygui 5.0 Workbench & RAudio Synth ready — Use sliders, color picker & synth buttons (or keys 1-4), [Q] quit."

until Raylib.close_window?
  break if Raylib.key_pressed?(Raylib::KeyboardKey::Q)
  phase += Raylib.get_frame_time * speed
  frames += 1

  notes.each_with_index do |(_, snd), idx|
    if Raylib.key_pressed?(Raylib::KeyboardKey::One.value + idx)
      RAudio.set_sound_pitch(snd, pitch)
      RAudio.play_sound(snd)
    end
  end

  Raylib.begin_drawing
  Raylib.clear_background(col(13, 18, 26))

  stage_center = vec2(265, 252)
  Raylib.draw_text("WAVELLITE // RAYGUI 5.0 + RAUDIO SYNTH", 20, 16, 18, col(56, 189, 248))
  Raylib.draw_rectangle_lines(18, 48, 494, 412, col(44, 58, 76))

  Raylib.begin_blend_mode(Raylib::BlendMode::Additive.value) if additive
  sides = sides_f.round.to_i.clamp(3, 12)
  5.times do |layer|
    r = radius - layer * 16.0_f32
    next if r < 14.0_f32
    rot = (phase * 52.0_f32) + layer * 18.0_f32
    layer_col = Raylib::Color.new(r: tint.r, g: tint.g, b: tint.b, a: (190 - layer * 28).clamp(40, 255).to_u8)
    Raylib.draw_poly(stage_center, sides, r, rot, layer_col)
    if wireframe
      Raylib.draw_poly_lines_ex(stage_center, sides, r + 3.0_f32, -rot * 0.7_f32, 2.0_f32, Raylib::RAYWHITE)
    end
  end
  Raylib.end_blend_mode if additive

  Raygui.panel(rect(526, 48, 256, 412), "RAYGUI 5.0 CONTROLS")
  Raygui.slider_bar(rect(584, 86, 176, 18), "Speed", speed.round(2).to_s, pointerof(speed), 0.0_f32, 4.0_f32)
  Raygui.slider_bar(rect(584, 114, 176, 18), "Radius", radius.to_i.to_s, pointerof(radius), 40.0_f32, 185.0_f32)
  Raygui.slider_bar(rect(584, 142, 176, 18), "Sides", sides.to_s, pointerof(sides_f), 3.0_f32, 12.0_f32)
  Raygui.slider_bar(rect(584, 170, 176, 18), "Pitch", pitch.round(2).to_s, pointerof(pitch), 0.5_f32, 2.0_f32)

  Raygui.check_box(rect(542, 202, 18, 18), "Wireframe Overlay", pointerof(wireframe))
  Raygui.check_box(rect(682, 202, 18, 18), "Additive", pointerof(additive))

  Raygui.color_picker(rect(542, 232, 196, 108), "Tint", pointerof(tint))

  Raygui.label(rect(542, 350, 224, 18), "RAudio Synth Chord (or keys 1-4):")
  notes.each_with_index do |(label, snd), idx|
    bx = 542 + (idx % 2) * 116
    by = 372 + (idx // 2) * 34
    if Raygui.button(rect(bx, by, 108, 28), label) != 0
      RAudio.set_sound_pitch(snd, pitch)
      RAudio.play_sound(snd)
    end
  end

  if Raygui.button(rect(542, 438, 224, 18), "Play Full C-Major Chord") != 0
    notes.each do |(_, snd)|
      RAudio.set_sound_pitch(snd, pitch)
      RAudio.play_sound(snd)
    end
  end

  Raylib.draw_fps(WIDTH - 92, 16)
  Raylib.end_drawing
end

notes.each { |(_, snd)| RAudio.unload_sound(snd) }
RAudio.close_audio_device
Raylib.close_window
puts "Raygui 5.0 Workbench exited cleanly after #{frames} frames."
`,
    },
  },
  {
    id: 'raylib_shader_canvas',
    tier: 'programs',
    category: 'prog_framebuffer',
    label: 'Custom GLSL ES Fragment Shader & RenderTexture2D',
    summary: 'Compiles an in-memory #version 100 GLSL ES crystal-interference fragment shader with live time, mouse, and palette uniforms over a RenderTexture2D.',
    tags: ['Raylib', 'GLSL', 'shaders', 'WebGL2', 'framebuffer'],
    framebuffer: true,
    interactive: true,
    hasShards: true,
    features: { framebuffer: true, output: true, network: false, input: false },
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_raylib_shader
version: 0.1.0

dependencies:
  raylib-cr:
    github: sol-vin/raylib-cr
    branch: wasm

wavellite:
  features:
    framebuffer: true
    output: true
    network: false
    input: false
`,
      'main.cr': `require "raylib-cr"

WIDTH  = 800
HEIGHT = 480

FRAG_SHADER = <<-GLSL
#version 100
precision mediump float;

varying vec2 fragTexCoord;
varying vec4 fragColor;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uScheme;

void main() {
  vec2 uv = (fragTexCoord * 2.0 - 1.0);
  uv.x *= uResolution.x / uResolution.y;

  vec2 m = (uMouse / uResolution) * 2.0 - 1.0;
  m.x *= uResolution.x / uResolution.y;

  float d = length(uv - m * 0.65);
  float w1 = sin(uv.x * 4.5 + uTime * 1.6) + cos(uv.y * 4.2 - uTime * 1.3);
  float w2 = sin(d * 9.0 - uTime * 2.8);
  float energy = 0.5 + 0.5 * sin(w1 * 1.4 + w2);

  vec3 cA = vec3(0.05, 0.12, 0.22);
  vec3 cB = vec3(0.14, 0.74, 0.96);
  vec3 cC = vec3(0.20, 0.86, 0.62);
  if (uScheme > 1.5) {
    cA = vec3(0.11, 0.05, 0.19);
    cB = vec3(0.95, 0.42, 0.48);
    cC = vec3(0.98, 0.76, 0.22);
  } else if (uScheme > 0.5) {
    cA = vec3(0.04, 0.14, 0.12);
    cB = vec3(0.20, 0.83, 0.60);
    cC = vec3(0.65, 0.95, 0.42);
  }

  vec3 col = mix(cA, cB, smoothstep(0.12, 0.82, energy));
  col = mix(col, cC, smoothstep(0.68, 0.99, energy));
  col += 0.16 / (0.18 + d * d * 4.0) * cC;

  gl_FragColor = vec4(col, 1.0) * fragColor;
}
GLSL

Raylib.init_window(WIDTH, HEIGHT, "Wavellite // Custom GLSL ES Fragment Shader")
Raylib.set_target_fps(60)

shader = Raylib.load_shader_from_memory(nil, FRAG_SHADER)
target = Raylib.load_render_texture(WIDTH, HEIGHT)

loc_time = Raylib.get_shader_location(shader, "uTime")
loc_res = Raylib.get_shader_location(shader, "uResolution")
loc_mouse = Raylib.get_shader_location(shader, "uMouse")
loc_scheme = Raylib.get_shader_location(shader, "uScheme")

res = StaticArray[WIDTH.to_f32, HEIGHT.to_f32]
Raylib.set_shader_value(shader, loc_res, res.to_unsafe.as(Void*), Raylib::ShaderUniformDataType::Vec2.value)

scheme = 0.0_f32
t = 0.0_f32
frames = 0
scheme_names = ["Wavellite Cyan", "Emerald Lattice", "Solar Plasma"]

puts "GLSL ES Fragment Shader ready — Move mouse to bend field, Click or [1-3] to switch palette, [Q] quit."

until Raylib.close_window?
  break if Raylib.key_pressed?(Raylib::KeyboardKey::Q)
  t += Raylib.get_frame_time
  frames += 1

  scheme = 0.0_f32 if Raylib.key_pressed?(Raylib::KeyboardKey::One)
  scheme = 1.0_f32 if Raylib.key_pressed?(Raylib::KeyboardKey::Two)
  scheme = 2.0_f32 if Raylib.key_pressed?(Raylib::KeyboardKey::Three)
  if Raylib.mouse_button_pressed?(Raylib::MouseButton::Left)
    scheme = ((scheme.to_i + 1) % 3).to_f32
  end

  mp = Raylib.get_mouse_position
  mouse_u = StaticArray[mp.x, HEIGHT.to_f32 - mp.y]

  Raylib.set_shader_value(shader, loc_time, pointerof(t).as(Void*), Raylib::ShaderUniformDataType::Float.value)
  Raylib.set_shader_value(shader, loc_mouse, mouse_u.to_unsafe.as(Void*), Raylib::ShaderUniformDataType::Vec2.value)
  Raylib.set_shader_value(shader, loc_scheme, pointerof(scheme).as(Void*), Raylib::ShaderUniformDataType::Float.value)

  Raylib.begin_texture_mode(target)
  Raylib.clear_background(Raylib::WHITE)
  Raylib.draw_rectangle(0, 0, WIDTH, HEIGHT, Raylib::WHITE)
  Raylib.end_texture_mode

  Raylib.begin_drawing
  Raylib.clear_background(Raylib::BLACK)

  Raylib.begin_shader_mode(shader)
  Raylib.draw_texture_rec(
    target.texture,
    Raylib::Rectangle.new(x: 0.0_f32, y: 0.0_f32, width: WIDTH.to_f32, height: -HEIGHT.to_f32),
    Raylib::Vector2.new(x: 0.0_f32, y: 0.0_f32),
    Raylib::WHITE
  )
  Raylib.end_shader_mode

  hud_bg = Raylib::Color.new(r: 12_u8, g: 16_u8, b: 23_u8, a: 205_u8)
  hud_rim = Raylib::Color.new(r: 56_u8, g: 189_u8, b: 248_u8, a: 180_u8)
  Raylib.draw_rectangle(14, 14, 460, 62, hud_bg)
  Raylib.draw_rectangle_lines(14, 14, 460, 62, hud_rim)
  Raylib.draw_text("GLSL ES #version 100 // Palette: #{scheme_names[scheme.to_i]}", 26, 24, 15, Raylib::RAYWHITE)
  Raylib.draw_text("Move Mouse: Warp Field  |  Click or [1-3]: Palette  |  [Q]: Quit", 26, 48, 12, Raylib::LIGHTGRAY)
  Raylib.draw_fps(WIDTH - 92, 18)

  Raylib.end_drawing
end

Raylib.unload_render_texture(target)
Raylib.unload_shader(shader)
Raylib.close_window
puts "GLSL ES Shader Canvas exited cleanly after #{frames} frames."
`,
    },
  },
  {
    id: 'doom_doo_cr',
    tier: 'programs',
    category: 'prog_framebuffer',
    label: 'DOO-CR: Playable Crystal DOOM Engine (D-Shwagginz/doo-cr)',
    summary: 'Pulls unforked D-Shwagginz/doo-cr + sol-vin/raylib-cr@wasm + shareware DOOM1.WAD from GitHub, compiles pure Crystal DOOM + OPL3 libADLMIDI to WASM, and runs live in the Framebuffer.',
    tags: ['DOOM', 'doo-cr', 'Raylib', 'framebuffer', 'shards'],
    framebuffer: true,
    interactive: true,
    hasShards: true,
    features: { framebuffer: true, output: true, network: false, input: false },
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: wavellite_doo_cr
version: 0.1.0

dependencies:
  raylib-cr:
    github: sol-vin/raylib-cr
    branch: wasm
  doo-cr:
    github: d-shwagginz/doo-cr
    branch: master

wavellite:
  features:
    framebuffer: true
    output: true
    network: false
    input: false
  assets:
    - path: DOOM1.WAD
      url: https://raw.githubusercontent.com/D-Shwagginz/doo-cr/master/DOOM1.WAD
`,
      'config.cfg': `mouse_sensitivity		5
sfx_volume		8
music_volume		8
show_messages		1
key_right		174
key_left		172
key_up		119
key_down		115
key_strafeleft		97
key_straferight		100
key_fire		157
key_use		32
key_strafe		184
key_speed		182
use_mouse		1
mouseb_fire		0
mouseb_strafe		1
mouseb_forward		2
mouse_move		0
use_joystick		0
joyb_fire		0
joyb_strafe		1
joyb_use		3
joyb_speed		2
screenblocks		10
detaillevel		0
crosshair		1
always_run		1
snd_channels		16
usegamma		0
fullscreen		0
midismoothpan		1
randompitching		0
amactivedraw		1
weaponfirecentered		1
midibank		16
`,
      'main.cr': `# =============================================================================
# DOO-CR — Pure Crystal DOOM Source Port by Devin Shwagginz (D-Shwagginz/doo-cr)
# =============================================================================
# Compiled 100% in-browser to WebAssembly with sol-vin/raylib-cr@wasm,
# libraylib.a (WebGL2 OffscreenCanvas), RAudio, and libADLMIDI OPL3 FM music!
#
# Controls (click the Framebuffer canvas to focus & lock mouse):
#   [Enter]        Select menu item
#   [Esc]          Open / close DOOM menu (press Esc inside canvas)
#   [WASD]         Move forward/back & strafe left/right
#   [Left / Right] Turn left / right (or move mouse!)
#   [Ctrl / Click] Fire weapon
#   [Space]        Use / open door / flip switch
#   [Tab]          Toggle Automap
#   [1-7]          Switch weapon
# =============================================================================

puts "Booting D-Shwagginz/doo-cr inside Wavellite WebAssembly..."
require "doo-cr"
`,
    },
  },
];
