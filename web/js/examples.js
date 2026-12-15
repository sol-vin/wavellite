// =============================================================================
// Curated Tiered Crystal Feature Catalog & Whole-Program Workspaces (60 Items)
// =============================================================================
// Organized across 3 progressive tiers and 12 dedicated categories:
//   01 // BASIC & FUNDAMENTALS (16 examples across 4 categories)
//   02 // ADVANCED & STDLIB    (30 examples across 5 categories)
//   03 // WHOLE PROGRAMS       (14 examples across 3 categories)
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
    icon: 'wand-magic-sparkles',
    desc: 'Deep dives into union flow-typing, generics, compile-time macros & AST, cooperative fibers, stdlib modules, and low-level C ABI.',
  },
  {
    id: 'programs',
    code: '03',
    shortLabel: 'PROGRAMS',
    label: 'Whole Programs & Apps',
    icon: 'rocket',
    desc: 'Complete multi-file applications, bytecode VMs, query engines, ANSI visual simulations, virtual servers, and shard-powered TUIs.',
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

  // --- 02 // ADVANCED & STDLIB (5 categories) ---
  {
    id: 'adv_types',
    tier: 'advanced',
    label: 'Type System, Generics & Safety',
    shortLabel: 'Types & Generics',
    icon: 'shield-halved',
    desc: 'Compile-time union narrowing, algebraic generics, bitwise @[Flags] enums, delegation, phantom units, and Wasm EH.',
  },
  {
    id: 'adv_meta',
    tier: 'advanced',
    label: 'Macros, Annotations, ECR & AST',
    shortLabel: 'Macros & AST',
    icon: 'wand-magic-sparkles',
    desc: 'Compile-time macro codegen, @[Annotation] reflection, inherited/method_missing hooks, ECR templates, and Crystal::Parser.',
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

  // --- 03 // WHOLE PROGRAMS & APPS (3 categories) ---
  {
    id: 'prog_apps',
    tier: 'programs',
    label: 'Complete Applications, VMs & Visuals',
    shortLabel: 'Apps & Compilers',
    icon: 'flask',
    desc: 'Multi-file bytecode compiler & VM, relational query engine, DAG build runner, 3D raycaster, ANSI Mandelbrot, and Markdown builder.',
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
  // TIER 02 // ADVANCED & STDLIB — 6. MACROS, ANNOTATIONS, ECR & AST (5)
  // ===========================================================================
  {
    id: 'macros',
    tier: 'advanced',
    category: 'adv_meta',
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
    tier: 'advanced',
    category: 'adv_meta',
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
    tier: 'advanced',
    category: 'adv_meta',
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
    id: 'ecr_templates',
    tier: 'advanced',
    category: 'adv_meta',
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
    tier: 'advanced',
    category: 'adv_meta',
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
  // TIER 02 // ADVANCED & STDLIB — 7. CONCURRENCY, FIBERS & CHANNELS (4)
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
  // TIER 03 // WHOLE PROGRAMS & APPS — 10. COMPLETE APPLICATIONS, VMS & VISUALS (6)
  // ===========================================================================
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
];
