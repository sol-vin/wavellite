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
    id: 'opal_tui',
    label: 'Opal Interactive TUI (shard.yml + xterm.js)',
    entry: 'main.cr',
    stdin: '',
    files: {
      'shard.yml': `name: opal_mineral_tui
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
      io << "\\e[1;38;2;52;211;153m╭──────────────────────────────────────────────────────────────╮\\e[0m\\n"
      io << "\\e[1;38;2;52;211;153m│\\e[0m  ◆ \\e[1;97mOpal TEA TUI inside Wavellite WebAssembly\\e[0m   #{title_pad}\\e[1;38;2;52;211;153m│\\e[0m\\n"
      io << "\\e[1;38;2;52;211;153m│\\e[0m\\e[90m#{sub_padded}\\e[0m\\e[1;38;2;52;211;153m│\\e[0m\\n"
      io << "\\e[1;38;2;52;211;153m╰──────────────────────────────────────────────────────────────╯\\e[0m\\n\\n"

      MINERALS.each_with_index do |m, idx|
        if idx == @selected
          io << "  \\e[1;38;2;16;185;129m❯ " << m[0].ljust(15) << "\\e[0m \\e[36m" << m[2].ljust(14) << "\\e[0m Mohs " << m[3] << "\\n"
        else
          io << "    \\e[37m" << m[0].ljust(15) << "\\e[0m \\e[90m" << m[2].ljust(14) << " Mohs " << m[3] << "\\e[0m\\n"
        end
      end

      io << "\\n  \\e[1;97mSelected Formula:\\e[0m \\e[38;2;253;224;71m#{cur[1]}\\e[0m\\n"
      io << "  \\e[1;97mLattice Energy  :\\e[0m \\e[38;2;56;189;248m[#{gauge}] #{@energy}%\\e[0m\\n\\n"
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
    id: 'http_ws_server',
    label: 'HTTP & WebSocket Server (Test in Network Tab)',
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
      <body style="font-family:system-ui;background:#0b131b;color:#e2e8f0;padding:20px">
        <h2 style="color:#34d399;margin-top:0">💎 Crystal HTTP::Server in WebAssembly</h2>
        <p>Served live from inside your browser Worker (Request <b>##{requests}</b> to <code>#{path}</code>).</p>
        <p>Try <code>GET /api/status</code> or open <code>ws://localhost:8080/ws</code> in the <b>Network</b> tab!</p>
      </body>
      </html>
    HTML
  end
end

address = server.bind_tcp("127.0.0.1", 8080)
puts "🟢 Listening on http://#{address} (and ws://#{address}/ws)"
puts "👉 Switch to the 'Network' tab on the right to send HTTP requests or WebSocket frames!"
server.listen
`,
    },
  },
  {
    id: 'tcp_udp_loopback',
    label: 'TCP & UDP Loopback + Cooperative Fibers',
    entry: 'main.cr',
    stdin: '',
    files: {
      'main.cr': `require "socket"

done = Channel(Nil).new

# 1. Multi-Fiber TCP Echo Server on 127.0.0.1:9001
tcp_server = TCPServer.new("127.0.0.1", 9001)
spawn do
  while client = tcp_server.accept?
    spawn do
      if line = client.gets
        client.puts "TCP_ACK(#{line.strip.reverse})"
      end
      client.close
    end
  end
end

# 2. UDP Datagram Telemetry Receiver on 127.0.0.1:9002
udp_server = UDPSocket.new
udp_server.bind("127.0.0.1", 9002)
spawn do
  msg, sender = udp_server.receive
  udp_server.send("UDP_PONG:#{msg.upcase}", to: sender)
  done.send(nil)
end

# Test TCP roundtrip across 3 concurrent client fibers
tcp_results = Channel(String).new(3)
["wavellite", "crystal", "asyncify"].each do |word|
  spawn do
    TCPSocket.open("127.0.0.1", 9001) do |sock|
      sock.puts(word)
      tcp_results.send("#{word} -> #{sock.gets}")
    end
  end
end

3.times { puts "[TCP] #{tcp_results.receive}" }

# Test UDP datagram roundtrip
udp_client = UDPSocket.new
udp_client.connect("127.0.0.1", 9002)
udp_client.send("mineral-telemetry-ok")
reply, _addr = udp_client.receive
puts "[UDP] #{reply}"

done.receive
udp_client.close
udp_server.close
tcp_server.close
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
  puts "Type numbers in the terminal (press Ctrl+D when done) or pre-fill STDIN!"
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
