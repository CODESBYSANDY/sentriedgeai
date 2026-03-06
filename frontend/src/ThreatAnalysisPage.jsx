import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
// ─── DATA ──────────────────────────────────────────────────────────────────────
const ALERTS = [
  { id: "ALT-0001", type: "Rapid File Modification Detected", risk: "High", device: "Edge Node Alpha", ip: "192.168.1.47", location: "Main Office LAN", time: "08:42:11", icon: "☣️" },

  { id: "ALT-0002", type: "Unusual Outbound Traffic Spike", risk: "Low", device: "Edge Node Beta", ip: "192.168.2.77", location: "Server Room", time: "09:15:33", icon: "📡" },

  { id: "ALT-0003", type: "Port Scan Activity Observed", risk: "Medium", device: "Edge Node Beta", ip: "192.168.2.103", location: "Server Room", time: "09:31:55", icon: "🔍" },

  { id: "ALT-0004", type: "Unauthorized SSH Login Attempt", risk: "High", device: "Edge Node Alpha", ip: "172.16.0.5", location: "Main Office LAN", time: "10:02:18", icon: "🔑" },

  { id: "ALT-0005", type: "DNS Tunneling Pattern Detected", risk: "Medium", device: "Edge Node Alpha", ip: "192.168.1.88", location: "Main Office LAN", time: "10:44:07", icon: "🌐" },

  { id: "ALT-0006", type: "Brute Force Attack - RDP", risk: "High", device: "Edge Node Gamma", ip: "10.0.0.22", location: "Branch Network", time: "11:09:42", icon: "🔐" },

  { id: "ALT-0007", type: "Suspicious Process Spawned", risk: "Medium", device: "Edge Node Alpha", ip: "192.168.1.120", location: "Main Office LAN", time: "11:33:29", icon: "⚙️" },

  { id: "ALT-0008", type: "Large Data Exfiltration Attempt", risk: "High", device: "Edge Node Beta", ip: "192.168.2.201", location: "Server Room", time: "12:01:14", icon: "📤" },

  { id: "ALT-0009", type: "ARP Spoofing Detected", risk: "Medium", device: "Edge Node Gamma", ip: "192.168.3.14", location: "Branch Network", time: "12:20:22", icon: "🕸️" },

  { id: "ALT-0010", type: "Ransomware-like Behavior Flagged", risk: "High", device: "Edge Node Alpha", ip: "192.168.1.99", location: "Main Office LAN", time: "12:45:10", icon: "💀" },
];

const THREAT_ANALYSIS = {
  "ALT-0001": {
    summary: "Critical ransomware-like encryption behavior detected. Multiple files being rapidly renamed with suspicious extensions. Possible WannaCry or LockBit variant activity.",
    attackVector: "Lateral movement via SMB vulnerability (EternalBlue). Initial access likely through phishing email attachment executing PowerShell dropper.",
    affectedSystems: ["File Server FS-01", "Shared Drive /mnt/data", "Backup Service"],
    iocs: ["Rapid .locked/.encrypted file extensions", "Shadow copy deletion commands", "C2 callbacks to 185.220.x.x"],
    cvss: 9.8,
    mitre: ["T1486 — Data Encrypted for Impact", "T1490 — Inhibit System Recovery", "T1059 — Command and Scripting Interpreter"],
    remediations: [
      { id: "R1", label: "Isolate affected endpoint immediately", severity: "critical", cmd: "sudo iptables -I INPUT -s 192.168.1.47 -j DROP && sudo iptables -I OUTPUT -d 192.168.1.47 -j DROP" },
      { id: "R2", label: "Kill suspicious encryption processes", severity: "critical", cmd: "sudo pkill -f 'cryptolocker|ransomware|encrypt' && sudo systemctl stop smbd" },
      { id: "R3", label: "Block C2 IP ranges at firewall", severity: "high", cmd: "sudo ufw deny out to 185.220.0.0/16 && sudo ufw deny in from 185.220.0.0/16" },
      { id: "R4", label: "Restore from last clean backup", severity: "high", cmd: "sudo rsync -avz /backup/clean_snapshot/ /mnt/data/ --delete" },
      { id: "R5", label: "Patch SMB vulnerability CVE-2017-0144", severity: "medium", cmd: "sudo apt-get update && sudo apt-get install -y samba && sudo systemctl restart smbd" },
    ],
  },
  "ALT-0002": {
    summary: "Systematic port scanning from internal IP detected across /24 subnet. Pattern matches Nmap SYN stealth scan. Possible reconnaissance phase before targeted attack.",
    attackVector: "Internal threat actor or compromised workstation performing network mapping. SYN packets sent to ports 22, 80, 443, 3389, 8080 across entire subnet.",
    affectedSystems: ["Subnet 192.168.2.0/24", "Network Infrastructure", "All accessible hosts"],
    iocs: ["High rate SYN packets without ACK", "Sequential port enumeration", "Multiple host connections within 10s"],
    cvss: 5.3,
    mitre: ["T1046 — Network Service Discovery", "T1595 — Active Scanning", "T1018 — Remote System Discovery"],
    remediations: [
      { id: "R1", label: "Rate-limit source IP at edge device", severity: "high", cmd: "sudo iptables -I INPUT -s 192.168.2.103 -m limit --limit 10/min -j ACCEPT && sudo iptables -A INPUT -s 192.168.2.103 -j DROP" },
      { id: "R2", label: "Enable IDS signature for port scan", severity: "high", cmd: "sudo snort -c /etc/snort/snort.conf -A alert -i eth0 -D" },
      { id: "R3", label: "Quarantine source workstation", severity: "medium", cmd: "sudo nmcli dev disconnect eth0 && sudo systemctl stop NetworkManager" },
    ],
  },
  "ALT-0003": {
    summary: "Sustained RDP brute force detected — 847 failed login attempts in 4 minutes from single external IP. Credential stuffing using leaked database likely.",
    attackVector: "External attacker using automated tool (Hydra/Medusa) with credential lists targeting exposed RDP port 3389. No MFA configured on target system.",
    affectedSystems: ["RDP Service :3389", "Domain Controller", "Active Directory"],
    iocs: ["847 failed logins in <5min", "Sequential username enumeration", "Known brute-force tool fingerprint"],
    cvss: 8.1,
    mitre: ["T1110 — Brute Force", "T1078 — Valid Accounts", "T1021.001 — Remote Desktop Protocol"],
    remediations: [
      { id: "R1", label: "Block attacker IP at firewall", severity: "critical", cmd: "sudo ufw deny from 10.0.0.22 to any port 3389 && sudo fail2ban-client set rdp banip 10.0.0.22" },
      { id: "R2", label: "Enforce account lockout policy", severity: "high", cmd: "sudo pam-auth-update --enable faillock && sudo faillock --user administrator --reset" },
      { id: "R3", label: "Move RDP to non-standard port + VPN-only", severity: "high", cmd: "sudo sed -i 's/^#\\?PortNumber=.*/PortNumber=55921/' /etc/xrdp/xrdp.ini && sudo systemctl restart xrdp" },
      { id: "R4", label: "Enable NLA and MFA on RDP", severity: "medium", cmd: "sudo reg add 'HKLM\\System\\CurrentControlSet\\Control\\Terminal Server\\WinStations\\RDP-Tcp' /v UserAuthentication /t REG_DWORD /d 1 /f" },
    ],
  },
  "ALT-0004": {
    summary: "DNS queries show characteristics of DNS tunneling — unusually long subdomain labels and high entropy strings. Data exfiltration via DNS protocol suspected.",
    attackVector: "Attacker using iodine or dnscat2 to encode data in DNS query/response pairs, bypassing traditional firewall rules that allow DNS traffic.",
    affectedSystems: ["DNS Resolver", "Outbound DNS Traffic", "Data Integrity"],
    iocs: ["Subdomains >50 chars", "Base64/hex in DNS labels", "High query frequency to single domain"],
    cvss: 6.5,
    mitre: ["T1071.004 — DNS Application Layer Protocol", "T1048 — Exfiltration Over Alternative Protocol"],
    remediations: [
      { id: "R1", label: "Block suspicious DNS domains at resolver", severity: "high", cmd: "echo '0.0.0.0 tunneldomain.xyz' >> /etc/hosts && sudo systemctl restart systemd-resolved" },
      { id: "R2", label: "Enable DNS over HTTPS with filtering", severity: "medium", cmd: "sudo apt install dnscrypt-proxy -y && sudo sed -i 's/^# server_names/server_names = [\"cloudflare-security\"]/' /etc/dnscrypt-proxy/dnscrypt-proxy.toml" },
      { id: "R3", label: "Deploy DNS anomaly detection rule", severity: "medium", cmd: "sudo snort --rule 'alert udp any any -> any 53 (msg:\"DNS Tunnel\"; content:\"|00|\"; dsize:>100; sid:1000001;)'" },
    ],
  },
  "ALT-0005": {
    summary: "Anomalous outbound data transfer of 4.7GB detected in 8 minutes. Destination: Eastern European IP range. Pattern consistent with staged exfiltration post-compromise.",
    attackVector: "Attacker established persistent access, staged data to temp directory, then compressed and exfiltrated via HTTPS to C2 server masquerading as cloud storage.",
    affectedSystems: ["File Server", "Database Server DB-02", "Confidential /mnt/sensitive"],
    iocs: ["4.7GB outbound in 8min", "HTTPS POST to 91.108.x.x", "zip/7z compression of /mnt/sensitive"],
    cvss: 9.1,
    mitre: ["T1041 — Exfiltration Over C2 Channel", "T1560 — Archive Collected Data", "T1005 — Data from Local System"],
    remediations: [
      { id: "R1", label: "Terminate active exfiltration connection", severity: "critical", cmd: "sudo ss -K dst 91.108.0.0/16 && sudo iptables -I OUTPUT -d 91.108.0.0/16 -j REJECT" },
      { id: "R2", label: "Isolate compromised server", severity: "critical", cmd: "sudo ifdown eth0 && echo 'Network interface disabled - awaiting forensics'" },
      { id: "R3", label: "Identify and remove persistence mechanism", severity: "high", cmd: "sudo crontab -l | grep -v '.sh' | crontab - && sudo find /tmp /var/tmp -name '*.sh' -delete" },
      { id: "R4", label: "Revoke all active sessions and tokens", severity: "high", cmd: "sudo pkill -u compromised_user && sudo deluser compromised_user sudo" },
    ],
  },
  "ALT-0006": {
    summary: "ARP cache poisoning attack detected — attacker sending gratuitous ARP replies to redirect traffic through rogue host enabling man-in-the-middle position.",
    attackVector: "Attacker using arpspoof or ettercap on local network segment. MAC address 00:0c:29:xx:xx:xx broadcasting false ARP replies for gateway IP 192.168.3.1.",
    affectedSystems: ["Network Switch", "Gateway Router", "All LAN hosts on subnet 3"],
    iocs: ["Duplicate IP-MAC bindings in ARP table", "Gratuitous ARPs >100/min", "Traffic redirection to unknown MAC"],
    cvss: 7.4,
    mitre: ["T1557.002 — ARP Cache Poisoning", "T1040 — Network Sniffing", "T1185 — Man in the Browser"],
    remediations: [
      { id: "R1", label: "Enable Dynamic ARP Inspection on switch", severity: "high", cmd: "sudo arptables -A INPUT --arp-mac-src 00:0c:29:aa:bb:cc -j DROP" },
      { id: "R2", label: "Set static ARP entries for critical hosts", severity: "high", cmd: "sudo arp -s 192.168.3.1 aa:bb:cc:dd:ee:ff && sudo arp -s 192.168.3.2 11:22:33:44:55:66" },
      { id: "R3", label: "Deploy ARP monitoring alert", severity: "medium", cmd: "sudo arpwatch -i eth0 -m security@company.local" },
    ],
  },
  "ALT-0007": {
    summary: "Multiple failed SSH attempts followed by a successful login from unusual geolocation (IP: Belarus). Session active for 12 minutes with elevated privilege escalation attempts.",
    attackVector: "Attacker compromised SSH key or used credential from dark web leak. Post-login activity shows sudo attempts, /etc/passwd read, and crontab modification.",
    affectedSystems: ["SSH Service :22", "Root Account", "System Configuration"],
    iocs: ["Login from BY geolocation", "sudo -l enumeration", "crontab -e modification attempt"],
    cvss: 8.8,
    mitre: ["T1078 — Valid Accounts", "T1548 — Abuse Elevation Control", "T1053 — Scheduled Task/Job"],
    remediations: [
      { id: "R1", label: "Terminate active SSH session immediately", severity: "critical", cmd: "sudo pkill -9 -u attacker_session && sudo last | head -5 && sudo userdel -r suspected_user" },
      { id: "R2", label: "Rotate all SSH keys and passwords", severity: "critical", cmd: "sudo ssh-keygen -t ed25519 -f /etc/ssh/ssh_host_ed25519_key && sudo systemctl restart ssh" },
      { id: "R3", label: "Restrict SSH to VPN/known IPs only", severity: "high", cmd: "echo 'AllowUsers admin@10.0.0.0/8' >> /etc/ssh/sshd_config && sudo systemctl reload sshd" },
      { id: "R4", label: "Enable SSH 2FA with TOTP", severity: "medium", cmd: "sudo apt install libpam-google-authenticator -y && google-authenticator --time-based --force" },
    ],
  },
  "ALT-0008": {
    summary: "Outbound traffic to port 8443 spiked 340% above baseline. Possible beaconing behavior from compromised IoT device or background update gone rogue.",
    attackVector: "Low-severity — likely misconfigured application or IoT firmware update. However, pattern matches C2 beaconing interval (every 60s). Monitoring recommended.",
    affectedSystems: ["IoT Subnet", "Outbound Firewall", "Bandwidth Monitor"],
    iocs: ["340% traffic spike on port 8443", "Regular 60s interval bursts", "Unknown process generating traffic"],
    cvss: 3.7,
    mitre: ["T1071 — Application Layer Protocol", "T1102 — Web Service"],
    remediations: [
      { id: "R1", label: "Identify process generating traffic", severity: "medium", cmd: "sudo ss -tlnp | grep 8443 && sudo lsof -i :8443 && sudo netstat -anp | grep 8443" },
      { id: "R2", label: "Throttle suspicious outbound traffic", severity: "low", cmd: "sudo tc qdisc add dev eth0 root tbf rate 1mbit burst 32kbit latency 400ms" },
    ],
  },
};

const RISK_COLORS = {
  High: { main: "#ff2d55", glow: "rgba(255,45,85,0.35)", bg: "rgba(255,45,85,0.08)", dim: "rgba(255,45,85,0.15)" },
  Medium: { main: "#ff9f0a", glow: "rgba(255,159,10,0.35)", bg: "rgba(255,159,10,0.08)", dim: "rgba(255,159,10,0.15)" },
  Low: { main: "#30d158", glow: "rgba(48,209,88,0.35)", bg: "rgba(48,209,88,0.08)", dim: "rgba(48,209,88,0.15)" },
};

const SEV_COLORS = { critical: "#ff2d55", high: "#ff9f0a", medium: "#ffd60a", low: "#30d158" };

// ─── MATRIX RAIN BACKGROUND ───────────────────────────────────────────────────
function MatrixRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const cols = Math.floor(canvas.width / 18);
    const drops = Array(cols).fill(1);
    const chars = "01アイウエオカキクケコサシスセソタチツテトナニヌネノ█▓▒░⚡⚠";
    let frame;

    const draw = () => {
      ctx.fillStyle = "rgba(0,4,8,0.055)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const isHead = drops[i] * 18 > canvas.height * 0.7;
        ctx.fillStyle = isHead
          ? "rgba(0,255,170,0.9)"
          : `rgba(0,${100 + Math.random() * 80},${60 + Math.random() * 60},${0.2 + Math.random() * 0.15})`;
        ctx.font = `${11 + Math.random() * 3}px 'JetBrains Mono', monospace`;
        ctx.fillText(char, i * 18, drops[i] * 18);
        if (drops[i] * 18 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 0.4 + Math.random() * 0.3;
      }
      frame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        opacity: 0.18,
        pointerEvents: "none",
      }}
    />
  );
}

// ─── STATIC ALERT CARD (grid layout) ──────────────────────────────────────────
function AlertCard({ alert, onSelect, isSelected }) {
  const [isHovered, setIsHovered] = useState(false);
  const rc = RISK_COLORS[alert.risk];

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onSelect(alert)}
      style={{
        cursor: "pointer",
        zIndex: isSelected ? 90 : 10,
        transform: `scale(${isHovered ? 1.03 : 1})`,
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        userSelect: "none",
      }}
    >
      <div
        style={{
          background: isSelected
            ? `linear-gradient(135deg, ${rc.dim} 0%, rgba(5,10,20,0.97) 100%)`
            : "linear-gradient(135deg, rgba(5,12,24,0.95) 0%, rgba(8,16,32,0.92) 100%)",
          border: `1px solid ${isSelected ? rc.main : rc.dim}`,
          borderRadius: "14px",
          padding: "14px 14px 12px",
          boxShadow: isSelected
            ? `0 0 40px ${rc.glow}, 0 0 80px ${rc.glow}, inset 0 1px 0 rgba(255,255,255,0.08)`
            : `0 8px 40px rgba(0,0,0,0.6), 0 0 20px ${rc.glow}, inset 0 1px 0 rgba(255,255,255,0.05)`,
          backdropFilter: "blur(20px)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* scan line effect */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "1px",
            background: `linear-gradient(90deg, transparent, ${rc.main}, transparent)`,
            animation: "scan 3s linear infinite",
          }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
          <div style={{ fontSize: "22px" }}>{alert.icon}</div>
          <div
            style={{
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: rc.main,
              background: rc.bg,
              border: `1px solid ${rc.dim}`,
              borderRadius: "4px",
              padding: "2px 7px",
            }}
          >
            {alert.risk.toUpperCase()}
          </div>
        </div>

        <div style={{ fontSize: "11px", color: "#c8d6e8", fontWeight: 600, lineHeight: 1.3, marginBottom: "8px" }}>
          {alert.type}
        </div>

        <div style={{ fontSize: "10px", color: "#4a6080", fontFamily: "'JetBrains Mono', monospace", marginBottom: "4px" }}>
          {alert.ip}
        </div>

        <div style={{ fontSize: "9px", color: "#2a3a4a" }}>{alert.device}</div>

        <div
          style={{
            marginTop: "10px",
            padding: "6px 10px",
            background: "rgba(0,255,170,0.06)",
            border: "1px solid rgba(0,255,170,0.12)",
            borderRadius: "6px",
            textAlign: "center",
            fontSize: "9px",
            color: "#00ffaa",
            fontWeight: 700,
            letterSpacing: "0.1em",
            cursor: "pointer",
          }}
        >
          ⚡ ANALYZE THREAT
        </div>
      </div>
    </div>
  );
}

// ─── THREAT ANALYSIS PANEL ────────────────────────────────────────────────────
function ThreatPanel({ alert, onClose }) {
  const [tab, setTab] = useState("analysis");
  const [accepted, setAccepted] = useState({});
  const [solved, setSolved] = useState({});
  const [executing, setExecuting] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "ai",
      text: `SentriEdge AI activated. I've analyzed **${alert.type}** from ${alert.ip}. CVSS score: **${THREAT_ANALYSIS[alert.id]?.cvss || "N/A"}**. Ask me anything about this threat or how to remediate it.`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const chatRef = useRef(null);
  const analysis = THREAT_ANALYSIS[alert.id];
  const rc = RISK_COLORS[alert.risk];

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [chatMessages]);

  const executeRemediation = useCallback((rem) => {
    setAccepted((a) => ({ ...a, [rem.id]: true }));
    setExecuting(rem.id);
    setTimeout(() => {
      setExecuting(null);
      setSolved((s) => ({ ...s, [rem.id]: true }));
    }, 2200);
  }, []);

  const sendChat = useCallback(async () => {
    const text = chatInput.trim();
    if (!text) return;
    const userMsg = { role: "user", text };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setAiTyping(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alert_type: alert.type,
          message: text,
        }),
      });
      const data = await res.json();
      const reply = data.reply || "Analysis unavailable. Check backend connectivity.";
      setChatMessages((prev) => [...prev, { role: "ai", text: reply }]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "ai", text: "⚠️ AI engine offline. Using cached threat intelligence." },
      ]);
    }

    setAiTyping(false);
  }, [chatInput, alert.type]);

  if (!analysis) return null;

  const solvedCount = Object.keys(solved).length;
  const totalRem = analysis.remediations.length;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,4,10,0.88)",
        backdropFilter: "blur(8px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          width: "min(96vw, 960px)",
          height: "min(90vh, 780px)",
          background: "linear-gradient(145deg, rgba(4,10,22,0.99) 0%, rgba(6,14,28,0.98) 100%)",
          border: `1px solid ${rc.main}50`,
          borderRadius: "20px",
          boxShadow: `0 0 80px ${rc.glow}, 0 0 160px ${rc.glow}40, inset 0 1px 0 rgba(255,255,255,0.06)`,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          animation: "panelIn 0.35s cubic-bezier(0.34,1.56,0.64,1)",
        }}
      >
        {/* Panel Header */}
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            background: `linear-gradient(90deg, ${rc.bg} 0%, transparent 60%)`,
            display: "flex",
            alignItems: "center",
            gap: "14px",
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: "28px" }}>{alert.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "16px", fontWeight: 800, color: "#e8f0ff", letterSpacing: "-0.02em" }}>
              {alert.type}
            </div>
            <div
              style={{
                fontSize: "11px",
                color: "#4a6080",
                fontFamily: "'JetBrains Mono', monospace",
                marginTop: "2px",
              }}
            >
              {alert.id} · {alert.ip} · {alert.device} · {alert.time}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                background: rc.bg,
                border: `1px solid ${rc.main}60`,
                fontSize: "11px",
                fontWeight: 800,
                color: rc.main,
                letterSpacing: "0.1em",
              }}
            >
              CVSS {analysis.cvss}
            </div>
            <div
              style={{
                padding: "4px 12px",
                borderRadius: "6px",
                background: rc.dim,
                border: `1px solid ${rc.main}80`,
                fontSize: "11px",
                fontWeight: 700,
                color: rc.main,
                letterSpacing: "0.08em",
              }}
            >
              {alert.risk.toUpperCase()}
            </div>
            {solvedCount > 0 && (
              <div
                style={{
                  padding: "4px 12px",
                  borderRadius: "6px",
                  background: "rgba(48,209,88,0.1)",
                  border: "1px solid rgba(48,209,88,0.3)",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#30d158",
                }}
              >
                ✔ {solvedCount}/{totalRem} RESOLVED
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#6a7a90",
              borderRadius: "8px",
              width: 32,
              height: 32,
              cursor: "pointer",
              fontSize: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div style={{ flexShrink: 0, display: "flex", gap: 0, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          {[
            ["analysis", "🔬 Analysis"],
            ["remediate", `🛠️ Remediate (${totalRem})`],
            ["chat", "🤖 AI Chat"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                padding: "12px 22px",
                background: "none",
                cursor: "pointer",
                border: "none",
                borderBottom: tab === key ? `2px solid ${rc.main}` : "2px solid transparent",
                color: tab === key ? rc.main : "#4a6080",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.06em",
                transition: "all 0.2s",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex" }}>
          {/* ANALYSIS TAB */}
          {tab === "analysis" && (
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "18px",
              }}
            >
              <div
                style={{
                  background: `linear-gradient(135deg, ${rc.bg} 0%, rgba(4,10,22,0.6) 100%)`,
                  border: `1px solid ${rc.dim}`,
                  borderRadius: "12px",
                  padding: "16px 18px",
                }}
              >
                <div
                  style={{
                    fontSize: "10px",
                    color: rc.main,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                    marginBottom: "8px",
                  }}
                >
                  ⚡ Threat Summary
                </div>
                <div style={{ fontSize: "13px", color: "#b0c0d8", lineHeight: 1.6 }}>{analysis.summary}</div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "12px",
                    padding: "16px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "10px",
                      color: "#4a6080",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      fontWeight: 700,
                      marginBottom: "10px",
                    }}
                  >
                    🎯 Attack Vector
                  </div>
                  <div style={{ fontSize: "12px", color: "#8a9ab8", lineHeight: 1.6 }}>{analysis.attackVector}</div>
                </div>
                <div
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "12px",
                    padding: "16px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "10px",
                      color: "#4a6080",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      fontWeight: 700,
                      marginBottom: "10px",
                    }}
                  >
                    🖥️ Affected Systems
                  </div>
                  {analysis.affectedSystems.map((s) => (
                    <div
                      key={s}
                      style={{
                        fontSize: "12px",
                        color: "#ff9f0a",
                        fontFamily: "'JetBrains Mono', monospace",
                        marginBottom: "4px",
                      }}
                    >
                      ▸ {s}
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "rgba(255,45,85,0.04)",
                  border: "1px solid rgba(255,45,85,0.12)",
                  borderRadius: "12px",
                  padding: "16px",
                }}
              >
                <div
                  style={{
                    fontSize: "10px",
                    color: "#ff2d55",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                    marginBottom: "10px",
                  }}
                >
                  🩸 Indicators of Compromise (IoCs)
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {analysis.iocs.map((ioc) => (
                    <div
                      key={ioc}
                      style={{
                        fontSize: "11px",
                        color: "#ff6b8a",
                        fontFamily: "'JetBrains Mono', monospace",
                        background: "rgba(255,45,85,0.08)",
                        border: "1px solid rgba(255,45,85,0.2)",
                        borderRadius: "6px",
                        padding: "4px 10px",
                      }}
                    >
                      ⚠ {ioc}
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "rgba(0,122,255,0.04)",
                  border: "1px solid rgba(0,122,255,0.12)",
                  borderRadius: "12px",
                  padding: "16px",
                }}
              >
                <div
                  style={{
                    fontSize: "10px",
                    color: "#0a84ff",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                    marginBottom: "10px",
                  }}
                >
                  🎖️ MITRE ATT&CK Framework
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {analysis.mitre.map((m) => (
                    <div
                      key={m}
                      style={{
                        fontSize: "12px",
                        color: "#5aabff",
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      ⬡ {m}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* REMEDIATE TAB */}
          {tab === "remediate" && (
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div style={{ fontSize: "12px", color: "#4a6080", marginBottom: "4px" }}>
                Accept each remediation step and execute to resolve the threat. Steps are ordered by priority.
              </div>
              {analysis.remediations.map((rem, i) => {
                const isAcc = accepted[rem.id];
                const isSol = solved[rem.id];
                const isExec = executing === rem.id;
                const sc = SEV_COLORS[rem.severity];
                return (
                  <div
                    key={rem.id}
                    style={{
                      background: isSol
                        ? "rgba(48,209,88,0.05)"
                        : isAcc
                          ? "rgba(255,255,255,0.04)"
                          : "rgba(255,255,255,0.02)",
                      border: `1px solid ${isSol ? "rgba(48,209,88,0.3)" : isAcc ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.06)"}`,
                      borderRadius: "12px",
                      padding: "16px 18px",
                      transition: "all 0.3s ease",
                      opacity: isSol ? 0.7 : 1,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "8px",
                          flexShrink: 0,
                          background: isSol ? "rgba(48,209,88,0.15)" : `${sc}18`,
                          border: `1px solid ${isSol ? "#30d158" : sc}40`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: 800,
                          color: isSol ? "#30d158" : sc,
                          fontFamily: "'JetBrains Mono', monospace",
                        }}
                      >
                        {isSol ? "✔" : i + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                          <span style={{ fontSize: "13px", color: isSol ? "#30d158" : "#c8d6e8", fontWeight: 600 }}>
                            {rem.label}
                          </span>
                          <span
                            style={{
                              fontSize: "9px",
                              fontWeight: 700,
                              letterSpacing: "0.1em",
                              color: sc,
                              background: `${sc}15`,
                              border: `1px solid ${sc}30`,
                              borderRadius: "4px",
                              padding: "2px 7px",
                              textTransform: "uppercase",
                            }}
                          >
                            {rem.severity}
                          </span>
                        </div>
                        {isAcc && (
                          <div
                            style={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: "11px",
                              color: "#00ffaa",
                              background: "rgba(0,255,170,0.04)",
                              border: "1px solid rgba(0,255,170,0.1)",
                              borderRadius: "8px",
                              padding: "10px 14px",
                              marginBottom: "10px",
                              lineHeight: 1.5,
                            }}
                          >
                            <span style={{ color: "#2ecc71" }}>$ </span>
                            {rem.cmd}
                          </div>
                        )}
                        <div style={{ display: "flex", gap: "8px" }}>
                          {!isAcc && !isSol && (
                            <button
                              onClick={() => setAccepted((a) => ({ ...a, [rem.id]: true }))}
                              style={{
                                padding: "6px 16px",
                                borderRadius: "7px",
                                cursor: "pointer",
                                background: `${sc}15`,
                                border: `1px solid ${sc}40`,
                                color: sc,
                                fontSize: "11px",
                                fontWeight: 700,
                                letterSpacing: "0.06em",
                                transition: "all 0.2s",
                              }}
                            >
                              ✔ Accept Fix
                            </button>
                          )}
                          {isAcc && !isSol && (
                            <button
                              onClick={() => executeRemediation(rem)}
                              style={{
                                padding: "6px 16px",
                                borderRadius: "7px",
                                cursor: isExec ? "not-allowed" : "pointer",
                                background: isExec ? "rgba(0,255,170,0.05)" : "rgba(0,255,170,0.12)",
                                border: "1px solid rgba(0,255,170,0.3)",
                                color: "#00ffaa",
                                fontSize: "11px",
                                fontWeight: 700,
                                letterSpacing: "0.06em",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                              }}
                            >
                              {isExec ? (
                                <>
                                  <span style={{ animation: "spin 0.8s linear infinite", display: "inline-block" }}>
                                    ⟳
                                  </span>{" "}
                                  Executing...
                                </>
                              ) : (
                                "⚡ Execute"
                              )}
                            </button>
                          )}
                          {isSol && (
                            <div style={{ fontSize: "11px", color: "#30d158", fontWeight: 700 }}>
                              ✅ Remediation Applied Successfully
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* AI CHAT TAB */}
          {tab === "chat" && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div
                ref={chatRef}
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "18px 22px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      gap: "10px",
                      justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                    }}
                  >
                    {msg.role === "ai" && (
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: "8px",
                          flexShrink: 0,
                          background: "linear-gradient(135deg, #0066ff, #00ffaa)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "14px",
                          boxShadow: "0 0 15px rgba(0,255,170,0.3)",
                        }}
                      >
                        🛡️
                      </div>
                    )}
                    <div
                      style={{
                        maxWidth: "75%",
                        padding: "12px 16px",
                        borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                        background:
                          msg.role === "user"
                            ? "linear-gradient(135deg, rgba(0,102,255,0.2), rgba(0,102,255,0.12))"
                            : "rgba(255,255,255,0.04)",
                        border:
                          msg.role === "user"
                            ? "1px solid rgba(0,102,255,0.3)"
                            : "1px solid rgba(255,255,255,0.07)",
                        fontSize: "13px",
                        color: "#b8cce0",
                        lineHeight: 1.55,
                      }}
                    >
                      {msg.text.split(/\*\*(.*?)\*\*/g).map((part, j) =>
                        j % 2 === 1 ? (
                          <strong key={j} style={{ color: "#e2eeff", fontWeight: 700 }}>
                            {part}
                          </strong>
                        ) : (
                          part
                        )
                      )}
                    </div>
                  </div>
                ))}
                {aiTyping && (
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: "8px",
                        background: "linear-gradient(135deg, #0066ff, #00ffaa)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "14px",
                      }}
                    >
                      🛡️
                    </div>
                    <div
                      style={{
                        padding: "12px 16px",
                        borderRadius: "14px 14px 14px 4px",
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        display: "flex",
                        gap: "4px",
                        alignItems: "center",
                      }}
                    >
                      {[0, 1, 2].map((d) => (
                        <div
                          key={d}
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: "#00ffaa",
                            animation: "bounce 1.2s ease infinite",
                            animationDelay: `${d * 0.2}s`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div
                style={{
                  padding: "14px 18px",
                  borderTop: "1px solid rgba(255,255,255,0.06)",
                  display: "flex",
                  gap: "10px",
                }}
              >
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendChat()}
                  placeholder={`Ask about ${alert.type}...`}
                  style={{
                    flex: 1,
                    padding: "11px 16px",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "10px",
                    color: "#c8d6e8",
                    fontSize: "13px",
                    outline: "none",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                />
                <button
                  onClick={sendChat}
                  style={{
                    padding: "11px 20px",
                    borderRadius: "10px",
                    cursor: "pointer",
                    background: "linear-gradient(135deg, rgba(0,102,255,0.3), rgba(0,255,170,0.15))",
                    border: "1px solid rgba(0,255,170,0.3)",
                    color: "#00ffaa",
                    fontSize: "13px",
                    fontWeight: 700,
                    boxShadow: "0 0 20px rgba(0,255,170,0.15)",
                  }}
                >
                  ⚡ Send
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function ThreatAnalysisPage() {
       const { id } = useParams();

        const decodedType = decodeURIComponent(id);

        const [selected, setSelected] = useState(
          ALERTS.find((a) => a.type === decodedType) || null
        );
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        overflow: "hidden",
        background: "#000408",
        fontFamily: "'DM Sans', sans-serif",
        position: "relative",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(0,255,170,0.2); border-radius: 3px; }
        @keyframes scan {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        @keyframes panelIn {
          0% { opacity: 0; transform: scale(0.88) translateY(20px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes float-pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
        @keyframes gridMove {
          0% { transform: translateY(0); }
          100% { transform: translateY(40px); }
        }
        button { font-family: inherit; }
        input { font-family: inherit; }
      `}</style>

      {/* Matrix Rain */}
      <MatrixRain />

      {/* Grid overlay */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          backgroundImage: `linear-gradient(rgba(0,255,170,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,170,0.015) 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
          animation: "gridMove 8s linear infinite",
        }}
      />

      {/* Radial glow orbs */}
      <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "15%",
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,102,255,0.06) 0%, transparent 70%)",
            animation: "float-pulse 6s ease infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "20%",
            right: "15%",
            width: 350,
            height: 350,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,255,170,0.05) 0%, transparent 70%)",
            animation: "float-pulse 8s ease infinite 2s",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,45,85,0.03) 0%, transparent 70%)",
            animation: "float-pulse 10s ease infinite 1s",
          }}
        />
      </div>

      {/* Header */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          height: 60,
          background: "rgba(0,4,10,0.9)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(0,255,170,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 28px",
          boxShadow: "0 0 40px rgba(0,255,170,0.05)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "9px",
              background: "linear-gradient(135deg, #0066ff, #00ffaa)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "17px",
              boxShadow: "0 0 25px rgba(0,255,170,0.4)",
            }}
          >
            🛡️
          </div>
          <div>
            <div style={{ fontSize: "15px", fontWeight: 800, color: "#e2f0ff", letterSpacing: "-0.02em" }}>
              SentriEdge <span style={{ color: "#00ffaa" }}>AI</span>
              <span
                style={{
                  fontSize: "11px",
                  color: "#2a4060",
                  fontWeight: 400,
                  marginLeft: "10px",
                  fontFamily: "JetBrains Mono",
                }}
              >
                THREAT ANALYSIS ENGINE
              </span>
            </div>
            <div
              style={{
                fontSize: "10px",
                color: "#2a4060",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              Hybrid Edge Cybersecurity · Real-time Incident Response
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div style={{ fontSize: "11px", color: "#2a5040", fontFamily: "'JetBrains Mono', monospace" }}>
            {ALERTS.filter((a) => a.risk === "High").length}{" "}
            <span style={{ color: "#ff2d55" }}>HIGH</span> ·{" "}
            {ALERTS.filter((a) => a.risk === "Medium").length}{" "}
            <span style={{ color: "#ff9f0a" }}>MEDIUM</span> ·{" "}
            {ALERTS.filter((a) => a.risk === "Low").length}{" "}
            <span style={{ color: "#30d158" }}>LOW</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#00ffaa",
                boxShadow: "0 0 10px #00ffaa",
              }}
            />
            <span
              style={{
                fontSize: "11px",
                color: "#00ffaa",
                fontWeight: 700,
                letterSpacing: "0.08em",
                fontFamily: "JetBrains Mono",
              }}
            >
              LIVE MONITORING
            </span>
          </div>
        </div>
      </div>

      {/* Instruction */}
      <div
        style={{
          position: "fixed",
          bottom: 24,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 50,
          padding: "10px 24px",
          background: "rgba(0,4,12,0.85)",
          border: "1px solid rgba(0,255,170,0.15)",
          borderRadius: "40px",
          backdropFilter: "blur(16px)",
          fontSize: "12px",
          color: "#2a6050",
          boxShadow: "0 0 30px rgba(0,255,170,0.06)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <span style={{ color: "#00ffaa80" }}>✦</span>
        <span>
          <strong style={{ color: "#00ffaa" }}>Click</strong> any alert card to open threat analysis
        </span>
        <span style={{ color: "#00ffaa20" }}>|</span>
        <span>
          <strong style={{ color: "#00ffaa" }}>Analyze</strong>, <strong style={{ color: "#00ffaa" }}>Remediate</strong>,
          or <strong style={{ color: "#00ffaa" }}>Chat</strong> with AI
        </span>
        <span style={{ color: "#00ffaa80" }}>✦</span>
      </div>

      
      

      {/* Threat Panel Modal */}
          {selected && (
      <ThreatPanel
        alert={selected}
        onClose={() => window.history.back()}
      />
    )}
    </div>
  );
}
