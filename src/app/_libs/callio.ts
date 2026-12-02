import type { CaseStudy } from "@/app/_libs/caseStudies";
import type { Project } from "@/app/_libs/projects";

const technologies = ["Go", "WebSocket", "Gemini Live", "Web Audio API"];
const description =
  "A real-time AI receptionist that can talk to a caller, request a human handoff and summarize the conversation.";
const githubUrl = "https://github.com/alexandrevanhoutte/CallioPoc";
const pictureUrl = "/project-picture/callio.png";

export const callioProject: Project = {
  id: 9,
  name: "Callio",
  category: "personal",
  status: "Working prototype",
  description,
  pictureUrl,
  technologies,
  githubUrl,
};

export const callioCaseStudy: CaseStudy = {
  id: callioProject.id,
  title: callioProject.name,
  seoTitle: "Callio - Real-Time AI Voice Assistant",
  introduction: "An AI receptionist you can talk to in real time",
  description,
  technologies,
  engineeringFocus: ["Backend engineering", "Real-time streaming", "Concurrency"],
  blocks: [
    {
      type: "section",
      title: "01 - Why I built it",
      paragraphs: [
        "Living in South Korea as a foreigner, I sometimes find phone calls difficult to handle in Korean. I wanted to see whether an AI assistant could answer on my behalf, understand why someone was calling and let me take over if needed.",
        "I built Callio to explore what models like Gemini and ChatGPT could do in this context. I started with a browser-based prototype rather than a real phone line, using Gemini Live to experiment with real-time conversations, audio streaming and interruptions.",
        "The frontend was never the focus of this project. I built a simple browser interface using HTML, CSS and vanilla JavaScript to easily access the microphone, test conversations and see the results in real time. This allowed me to focus on the backend and voice integration without spending time on frontend development.",
      ],
    },
    {
      type: "image",
      src: pictureUrl,
      alt: "Callio's browser interface showing test call controls and an empty conversation panel.",
      width: 2086,
      height: 1182,
      caption: "Browser-based playground used to test voice conversations.",
    },
    {
      type: "section",
      title: "02 - How it works",
      paragraphs: [],
      orderedList: [
        { label: "Start a call.", text: "The browser streams microphone audio to the Go backend." },
        { label: "Have a conversation.", text: "Gemini Live responds with audio and live transcripts." },
        { label: "Ask for a handoff.", text: "The owner can accept, decline or simulate no answer." },
        { label: "Review the call.", text: "A separate AI model generates a structured summary after the call ends." },
      ],
      subsections: [
        {
          title: "A call from start to finish",
          paragraphs: [
            "The main flow follows a call from the browser opening a live session to receiving its final summary. Handoffs and interruptions are omitted here to keep the diagram simple.",
          ],
          diagram: {
            type: "diagram",
            src: "/case-studies/callio/call-sequence.svg",
            alt: "The browser starts a call with the Go backend, which opens a Gemini Live session. During the conversation, microphone audio flows from the browser through the backend to Gemini, and assistant audio and transcripts return the same way. Gemini requests the call to end; the browser finishes playback and confirms it to the backend, which completes the call. The backend sends the final transcript and metadata to the Gemini text model, receives a structured summary, and sends it to the browser.",
            width: 900,
            height: 1010,
            wide: true,
            loading: "eager",
          },
        },
        {
          title: "System architecture",
          paragraphs: [
            "The Go backend manages the call and connects the browser to two separate Gemini models: one for live conversations and one for summaries.",
          ],
          diagram: {
            type: "diagram",
            src: "/case-studies/callio/architecture.svg",
            alt: "The browser and Go backend communicate over WebSocket. The backend exchanges live audio and events with Gemini Live, and sends the transcript and metadata to a separate Gemini text model, which returns a summary.",
            width: 600,
            height: 620,
          },
        },
      ],
    },
    {
      type: "section",
      title: "03 - The interesting parts",
      paragraphs: [],
      subsections: [
        {
          title: "Keeping the conversation flowing",
          paragraphs: [
            "A voice conversation needs to send and receive audio continuously. The browser splits microphone audio into small chunks, while separate Go goroutines handle incoming audio, model responses and inactivity checks.",
            "If the connection slows down, the browser can drop microphone frames to avoid building up too much pending audio. Go contexts help clean up the session when the caller disconnects.",
          ],
        },
        {
          title: "What happens when someone interrupts?",
          paragraphs: [
            "When the caller interrupts the assistant, audio from the previous response may still be arriving or waiting to play. Clearing the playback queue isn't enough if more of that audio arrives afterward.",
            "I assign a turn ID to each assistant response. When Gemini signals an interruption, the backend discards any remaining audio from that turn and tells the browser to clear its playback queue. The next response can play normally without restarting the connection.",
          ],
        },
        {
          title: "Keeping the AI provider replaceable",
          paragraphs: [
            "I didn't want the application to depend directly on Google's SDK. Two Go interfaces, `VoiceProvider` and `VoiceSession`, separate the AI integration from the transport and call logic.",
            "Gemini is the only AI provider implemented today, but another compatible provider could be added without rewriting the call lifecycle.",
          ],
          diagram: {
            type: "diagram",
            src: "/case-studies/callio/providers.svg",
            alt: "The Go backend uses the VoiceProvider and VoiceSession interfaces. The Gemini adapter and scripted testing provider implement the interfaces; a future provider is not implemented.",
            width: 600,
            height: 600,
            caption: "Gemini: implemented · Scripted provider: testing only · Future provider: not implemented.",
          },
        },
        {
          title: "The AI can ask, but the backend decides",
          paragraphs: [
            "Gemini can request a handoff, record a message or ask to end a call. The Go backend validates those requests and uses a state machine to control what happens next.",
            "A handoff request is not an accepted transfer. If the owner declines or doesn't answer, the assistant resumes the conversation. If the owner accepts, the prototype simulates a human takeover.",
          ],
          diagram: {
            type: "diagram",
            src: "/case-studies/callio/lifecycle.svg",
            alt: "A handoff request moves AI active to handoff required. Accept moves to human active; decline or no answer returns to AI active. Ending a human call or a natural or idle AI end moves to completed. Human takeover is simulated.",
            width: 600,
            height: 650,
            caption: "Human takeover is simulated.",
          },
        },
        {
          title: "Ending a conversation naturally",
          paragraphs: [
            "When the assistant says goodbye, some audio may still be waiting to play. The backend waits for the browser to confirm that playback has finished before completing the call. A timeout prevents the session from waiting indefinitely.",
          ],
          diagram: {
            type: "diagram",
            src: "/case-studies/callio/end-sequence.svg",
            alt: "Gemini sends request_call_end to the Go backend. The backend sends call_finishing to the browser, which finishes playing goodbye audio and sends playback_finished to the backend. The backend then sends completed to the browser.",
            width: 900,
            height: 640,
            wide: true,
            caption: "Normal completion path; a timeout is used if playback is not acknowledged.",
          },
        },
      ],
    },
    {
      type: "section",
      title: "04 - Where it stands",
      paragraphs: [
        "Callio supports live voice conversations, transcripts, simulated handoffs and structured summaries in French, English and Korean.",
        "It runs locally in a single Go process, with no real phone integration, account system or persistent call history.",
      ],
    },
  ],
};
