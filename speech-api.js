(function () {
  const { useCallback, useEffect, useRef, useState } = React;

  function SpeechRecognitionApp() {
    const [isRecording, setIsRecording] = useState(false);
    const [isSupported, setIsSupported] = useState(true);
    const [segments, setSegments] = useState([]);
    const recognitionRef = useRef(null);

    useEffect(() => {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (typeof SpeechRecognition === "undefined") {
        setIsSupported(false);
        return undefined;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      const handleResult = (event) => {
        const nextSegments = [];

        for (const result of event.results) {
          nextSegments.push({
            text: result[0].transcript,
            final: result.isFinal,
          });
        }

        setSegments(nextSegments);
      };

      const handleEnd = () => {
        setIsRecording(false);
      };

      recognition.addEventListener("result", handleResult);
      recognition.addEventListener("end", handleEnd);

      recognitionRef.current = recognition;

      return () => {
        recognition.removeEventListener("result", handleResult);
        recognition.removeEventListener("end", handleEnd);
        recognition.stop();
        recognitionRef.current = null;
      };
    }, []);

    const onToggleRecording = useCallback(() => {
      const recognition = recognitionRef.current;

      if (!recognition) {
        return;
      }

      setIsRecording((prevIsRecording) => {
        if (prevIsRecording) {
          recognition.stop();
        } else {
          setSegments([]);
          recognition.start();
        }

        return !prevIsRecording;
      });
    }, []);

    if (!isSupported) {
      return React.createElement(
        React.Fragment,
        null,
        React.createElement("h1", null, "Web Speech API example"),
        React.createElement("p", null, "Click the button and start speaking"),
        React.createElement(
          "p",
          { id: "error-message", role: "alert" },
          "Button was removed",
          React.createElement("br"),
          "Your browser doesn't support Speech Recognition with the Web Speech API"
        )
      );
    }

    return React.createElement(
      React.Fragment,
      null,
      React.createElement("h1", null, "Web Speech API example"),
      React.createElement("p", null, "Click the button and start speaking"),
      React.createElement(
        "button",
        {
          type: "button",
          onClick: onToggleRecording,
        },
        isRecording ? "Stop recording" : "Start recording"
      ),
      React.createElement(
        "div",
        { id: "transcription-result" },
        segments.map((segment, index) =>
          React.createElement(
            "p",
            {
              key: index,
              className: segment.final ? "final" : undefined,
            },
            segment.text
          )
        )
      )
    );
  }

  const container = document.getElementById("root");

  if (container) {
    const app = React.createElement(SpeechRecognitionApp);

    if (typeof ReactDOM.createRoot === "function") {
      const root = ReactDOM.createRoot(container);
      root.render(app);
    } else if (typeof ReactDOM.render === "function") {
      ReactDOM.render(app, container);
    }
  }
})();
