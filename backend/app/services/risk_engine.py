from typing import List


# ----------------------------
# ALERT RISK CLASSIFICATION
# ----------------------------
def calculate_risk(alert_type: str) -> str:
    """
    Basic rule-based risk classification
    """

    high_risk = [
        "Ransomware-like Behavior Flagged",
        "Large Data Exfiltration Attempt",
        "Brute Force Attack - RDP",
        "Unauthorized SSH Login Attempt",
    ]

    medium_risk = [
        "Port Scan Activity Observed",
        "DNS Tunneling Pattern Detected",
        "ARP Spoofing Detected",
    ]

    if alert_type in high_risk:
        return "High"

    if alert_type in medium_risk:
        return "Medium"

    return "Low"


# ----------------------------
# ORGANIZATION RISK SCORE
# ----------------------------
def calculate_org_risk(alerts: List[dict]) -> int:
    """
    Calculate overall organization risk score
    """

    score = 0

    for alert in alerts:

        if alert["risk"] == "High":
            score += 5

        elif alert["risk"] == "Medium":
            score += 3

        elif alert["risk"] == "Low":
            score += 1

    return score