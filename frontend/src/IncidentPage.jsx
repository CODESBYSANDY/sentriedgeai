import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const BASE_URL = "http://127.0.0.1:8000";

const riskColors = {
  HIGH: "#ff3b5c",
  MEDIUM: "#f5a623",
  LOW: "#00e5a0"
};

export default function IncidentPage() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [alert, setAlert] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [loading, setLoading] = useState(true);

  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Fetch alert + AI analysis
  useEffect(() => {

    fetch(`${BASE_URL}/alerts/${id}`)
      .then(res => res.json())
      .then(data => setAlert(data))
      .catch(() => console.error("Alert fetch failed"));

    fetch(`${BASE_URL}/ai/${id}`)
      .then(res => res.json())
      .then(data => {
        setAiAnalysis(data.analysis || data.ai_response || "No AI analysis available.");
        setLoading(false);
      })
      .catch(() => {
        setAiAnalysis("AI analysis unavailable.");
        setLoading(false);
      });

  }, [id]);


  const sendMessage = async () => {

    if (!chatInput.trim()) return;

    const userMessage = { role: "user", text: chatInput };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput("");
    setChatLoading(true);

    try {

      const res = await fetch(`${BASE_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          alert_type: alert?.alert_type || "Unknown security alert",
          message: chatInput
        })
      });

      const data = await res.json();

      setChatMessages(prev => [
        ...prev,
        { role: "assistant", text: data.reply || "AI did not respond." }
      ]);

    } catch {

      setChatMessages(prev => [
        ...prev,
        { role: "assistant", text: "AI service unavailable." }
      ]);

    }

    setChatLoading(false);
  };


  if (!alert) {
    return (
      <div style={{ color: "white", padding: "40px" }}>
        Loading investigation console...
      </div>
    );
  }

  const risk = alert.risk_level?.toUpperCase() || "LOW";
  const riskColor = riskColors[risk];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050b17",
        color: "#d6e2ff",
        fontFamily: "DM Sans, sans-serif",
        padding: "40px"
      }}
    >

      <style>{`

        @keyframes pulse {
          0%{opacity:.5;transform:scale(.9)}
          50%{opacity:1;transform:scale(1.1)}
          100%{opacity:.5;transform:scale(.9)}
        }

        .glass-card{
          background:rgba(255,255,255,0.03);
          border:1px solid rgba(255,255,255,0.08);
          backdrop-filter:blur(10px);
          border-radius:14px;
          padding:24px;
        }

      `}</style>

      {/* HEADER */}

      <div style={{ marginBottom: "30px" }}>
        <div style={{ fontSize: "28px", fontWeight: 800 }}>
          SOC INCIDENT INVESTIGATION
        </div>

        <div style={{ color: "#6b7a99" }}>
          Threat analysis console for security operations center
        </div>
      </div>


      {/* INCIDENT SUMMARY */}

      <div className="glass-card">

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px"
        }}>

          <div style={{ fontSize: "20px", fontWeight: 700 }}>
            {alert.alert_type}
          </div>

          <div style={{
            padding: "4px 12px",
            borderRadius: "6px",
            border: `1px solid ${riskColor}50`,
            color: riskColor,
            fontSize: "12px",
            fontWeight: 700
          }}>
            {risk}
          </div>

        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: "20px"
          }}
        >

          <Info label="Alert ID" value={`ALT-${alert.id}`} />
          <Info label="Source IP" value={alert.source_ip} />
          <Info label="Device ID" value={alert.device_id} />
          <Info label="Timestamp" value={alert.timestamp} />

        </div>

      </div>


      {/* ATTACK VISUAL */}

      <div className="glass-card" style={{ marginTop: "25px" }}>

        <div style={{ fontSize: "16px", fontWeight: 700, marginBottom: "14px" }}>
          Attack Activity
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>

          <div style={{
            width: "10px",
            height: "10px",
            borderRadius: "50%",
            background: riskColor,
            animation: "pulse 1.2s infinite"
          }} />

          <div style={{ color: "#8fa3c7" }}>
            Suspicious activity detected from <b>{alert.source_ip}</b>
          </div>

        </div>

      </div>


      {/* AI ANALYSIS */}

      <div className="glass-card" style={{ marginTop: "25px" }}>

        <div style={{ fontSize: "16px", fontWeight: 700, marginBottom: "16px" }}>
          AI SOC Analysis
        </div>

        {loading ? (
          <div style={{ color: "#6b7a99" }}>
            AI engine analyzing threat...
          </div>
        ) : (
          <div style={{
            whiteSpace: "pre-wrap",
            lineHeight: "1.7",
            color: "#a9b8d9"
          }}>
            {aiAnalysis}
          </div>
        )}

      </div>


      {/* ACTION BUTTONS */}

      <div style={{ marginTop: "30px", display: "flex", gap: "14px" }}>

        <button
          onClick={() => {
            fetch(`${BASE_URL}/alerts/resolve/${id}`, { method: "PUT" });
            navigate("/");
          }}
          style={{
            padding: "10px 20px",
            background: "#00e5a0",
            border: "none",
            borderRadius: "8px",
            fontWeight: 700,
            cursor: "pointer"
          }}
        >
          Resolve Incident
        </button>

        <button
          onClick={() => navigate("/")}
          style={{
            padding: "10px 20px",
            background: "transparent",
            border: "1px solid #2b395a",
            borderRadius: "8px",
            color: "#d6e2ff",
            cursor: "pointer"
          }}
        >
          Back to Dashboard
        </button>

      </div>


      {/* AI CHATBOT */}

      <div className="glass-card" style={{ marginTop: "30px" }}>

        <div style={{ fontSize: "16px", fontWeight: 700, marginBottom: "16px" }}>
          AI SOC Assistant
        </div>

        <div style={{
          maxHeight: "320px",
          overflowY: "auto",
          marginBottom: "14px"
        }}>

          {chatMessages.map((msg, i) => (
            <div key={i} style={{
              marginBottom: "10px",
              textAlign: msg.role === "user" ? "right" : "left"
            }}>

              <div style={{
                display: "inline-block",
                padding: "10px 14px",
                borderRadius: "10px",
                background: msg.role === "user"
                  ? "#0066ff"
                  : "rgba(255,255,255,0.06)",
                maxWidth: "70%",
                whiteSpace: "pre-wrap"
              }}>
                {msg.text}
              </div>

            </div>
          ))}

          {chatLoading && (
            <div style={{ color: "#6b7a99" }}>
              AI thinking...
            </div>
          )}

        </div>


        <div style={{ display: "flex", gap: "8px" }}>

          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask AI about this attack..."
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #2a3a55",
              background: "#0b1224",
              color: "white"
            }}
          />

          <button
            onClick={sendMessage}
            style={{
              padding: "10px 18px",
              background: "#0066ff",
              border: "none",
              borderRadius: "6px",
              color: "white",
              cursor: "pointer"
            }}
          >
            Send
          </button>

        </div>

      </div>

    </div>
  );
}


function Info({ label, value }) {

  return (
    <div>

      <div style={{
        fontSize: "10px",
        color: "#6b7a99",
        textTransform: "uppercase",
        marginBottom: "4px"
      }}>
        {label}
      </div>

      <div style={{
        fontSize: "13px",
        fontFamily: "JetBrains Mono"
      }}>
        {value}
      </div>

    </div>
  );

}