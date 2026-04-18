import React from "react";
import "../styles/VoiceAssistant.css";

const VoiceAssistant = ({ isListening }) => {
  return (
    <div className={`voice-container ${isListening ? "active" : ""}`}>
      <img
        src="/assets/images/voice_assistant.png"
        alt="Magical Voice Assistant"
        className="voice-orb"
      />
      <div className="voice-status">
        {isListening ? "Listening..." : "Click to Speak"}
      </div>
    </div>
  );
};

export default VoiceAssistant;
