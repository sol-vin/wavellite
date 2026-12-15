// Curated built-in Crystal starter workspaces for Wavellite.

export const EXAMPLES = [
  {
    id: 'tour',
    label: 'Wavellite Tour (Colorize & Pipelines)',
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "colorize"
Colorize.enabled = true

puts "💎 Welcome to Wavellite!".colorize(:light_green).bold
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
    id: 'multifile',
    label: 'Multi-File Project (Generics & Structs)',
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
    id: 'macros',
    label: 'Compile-Time Macros & Reflection',
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `macro define_fsm(name, transitions)
  class {{name.id}}
    enum State
      {% for pair in transitions %}
        {{pair[0].id.camelcase}}
        {{pair[2].id.camelcase}}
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
    id: 'json_regex',
    label: 'JSON Serialization & PCRE2 Regex',
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "json"

struct ReleaseEntry
  include JSON::Serializable

  getter project : String
  getter version : String
  getter target : String
end

payload = %([
  {"project": "wavellite", "version": "0.1.4", "target": "wasm32-unknown-emscripten"},
  {"project": "lapis",     "version": "4.8.12", "target": "wasm32-unknown-emscripten"},
  {"project": "sunstone",  "version": "0.1.57", "target": "native"}
])

entries = Array(ReleaseEntry).from_json(payload)
semver_re = /^(?<major>\\d+)\\.(?<minor>\\d+)\\.(?<patch>\\d+)$/

entries.each do |entry|
  if m = semver_re.match(entry.version)
    puts "#{entry.project.ljust(10)} -> major=#{m["major"]} minor=#{m["minor"]} build=#{m["patch"]} [#{entry.target}]"
  end
end
`,
    },
  },
  {
    id: 'vfs_gzip',
    label: 'Virtual Filesystem & Gzip Compression',
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "compress/gzip"
require "digest/sha256"

notes = File.read("notes.txt")
puts "Loaded notes.txt (#{notes.bytesize} bytes):"
puts notes

File.open("notes.txt.gz", "wb") do |file|
  Compress::Gzip::Writer.open(file) do |gzip|
    gzip.print(notes)
  end
end

gz_size = File.size("notes.txt.gz")
roundtrip = File.open("notes.txt.gz", "rb") do |file|
  Compress::Gzip::Reader.open(file, &.gets_to_end)
end

puts "\\nCompressed to #{gz_size} bytes (roundtrip match: #{roundtrip == notes})"
puts "SHA-256: #{Digest::SHA256.hexdigest(roundtrip)}"
`,
      'notes.txt': `Wavellite runs Crystal + LLVM 24 + wasm-ld inside an Emscripten virtual filesystem.
Non-Crystal project tabs are mounted directly in the runner's working directory!`,
    },
  },
  {
    id: 'stdin_stats',
    label: 'STDIN Stream Processing',
    entry: 'main.cr',
    stdin: '42\n108\n19\n256\n75\n',
    files: {
      'main.cr': `values = STDIN.each_line.compact_map(&.strip.to_f64?).to_a

if values.empty?
  puts "Provide numbers in the STDIN tab!"
else
  sum = values.sum
  mean = sum / values.size
  min, max = values.minmax
  puts "Count : #{values.size}"
  puts "Sum   : #{sum}"
  puts "Mean  : #{mean.round(2)}"
  puts "Range : #{min} .. #{max}"
end
`,
    },
  },
];
