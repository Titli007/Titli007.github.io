import MediFlowPipeline from "./MediFlowPipeline";
import Reveal, { SectionHead } from "./Reveal";
import TenantChat from "./TenantChat";
import VoiceReceptionist from "./VoiceReceptionist";

export default function Projects() {
  return (
    <section className="projects" id="projects">
      <div className="wrap">
        <SectionHead num="03" title="Things I built on my own" />

        <Reveal className="proj">
          <div className="proj-head">
            <span className="proj-idx">A</span>
            <h3>Namaste Clinic</h3>
            <div className="proj-links">
              <a href="https://github.com/Titli007/namaste-clinic-backend" target="_blank" rel="noopener">
                Backend ↗
              </a>
              <a href="https://github.com/Titli007/namaste-clinic-frontend" target="_blank" rel="noopener">
                Frontend ↗
              </a>
            </div>
          </div>
          <div className="cq">
            <div className="cq-text">
              <p className="proj-lede">
                An AI voice receptionist for clinics. Patients call from the browser in English, Hindi
                or Hinglish, and it books, cancels or reschedules against the doctors&apos; real
                availability.
              </p>
              <p>
                The voice pipeline runs on LiveKit Agents: Silero VAD and LiveKit&apos;s semantic turn
                detector decide when the patient has finished, Deepgram Nova-3 transcribes,
                GPT-4.1 reasons and calls tools, and Cartesia Sonic-3 answers, switching between
                English and Hindi reply by reply.
              </p>
              <p>
                The LLM can only act through six tools I wrote on the FastAPI backend (
                <code className="inline">list_doctors</code>, <code className="inline">check_availability</code>,{" "}
                <code className="inline">book_appointment</code>, <code className="inline">find_appointments</code>,{" "}
                <code className="inline">cancel_appointment</code>, <code className="inline">reschedule_appointment</code>
                ), and it reads the details back aloud before changing anything.
              </p>
              <p>
                Staff manage doctors, schedules, leave days, patients and appointments in a Next.js
                dashboard on the same database, so a booking made by voice shows up there
                immediately.
              </p>
              <p className="tags">
                LiveKit · WebRTC · Deepgram · GPT-4.1 · Cartesia · Silero VAD · FastAPI · SQLModel · SQLite · Next.js 16 · Tailwind
              </p>
            </div>
            <VoiceReceptionist />
          </div>
        </Reveal>

        <Reveal className="proj">
          <div className="proj-head">
            <span className="proj-idx">B</span>
            <h3>MediFlow</h3>
            {/* TODO: replace # with the real live URL and the repo URL */}
            <div className="proj-links">
              <a href="#" target="_blank" rel="noopener">
                Live ↗
              </a>
              <a href="https://github.com/Titli007" target="_blank" rel="noopener">
                Code ↗
              </a>
            </div>
          </div>
          <p className="proj-lede">
            Clinical documents arrive as scans and PDFs. MediFlow reads them, indexes them, and lets
            a care team ask questions across them. Click a stage to inspect it.
          </p>
          <MediFlowPipeline />
          <p className="tags">React · TypeScript · FastAPI · pgvector · Gemini · Cohere · Google Vision OCR</p>
        </Reveal>

        <Reveal className="proj">
          <div className="proj-head">
            <span className="proj-idx">C</span>
            <h3>CustomerQuick</h3>
            {/* TODO: replace with the real backend and frontend repo URLs */}
            <div className="proj-links">
              <a href="https://github.com/Titli007" target="_blank" rel="noopener">
                Backend ↗
              </a>
              <a href="https://github.com/Titli007" target="_blank" rel="noopener">
                Frontend ↗
              </a>
            </div>
          </div>
          <div className="cq">
            <div className="cq-text">
              <p className="proj-lede">
                A customer-support platform where every business gets its own knowledge base and its
                own bot, all on one backend.
              </p>
              <p>
                I built the tenant-aware backend, conversation and message management, intent
                routing, the RAG layer, and LLM orchestration across Gemini and local models on
                Ollama. Chat runs over WebSockets.
              </p>
              <p className="try">Switch tenants: same question, different knowledge base.</p>
              <p className="tags">FastAPI · PostgreSQL · pgvector · Next.js · WebSockets · Gemini · Ollama</p>
            </div>
            <TenantChat />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
