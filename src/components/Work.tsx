"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import AudioPipeline from "./AudioPipeline";
import Reveal, { SectionHead } from "./Reveal";
import SubscriptionPhone from "./SubscriptionPhone";

export default function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="work" id="work">
      <div className="wrap">
        <SectionHead num="02" title="Where I've worked" />

        <div className="timeline" ref={ref}>
          <div className="tl-line">
            <motion.div className="tl-fill" style={{ scaleY }} />
          </div>

          <Reveal className="role">
            <span className="tl-node" />
            <div className="role-text">
              <span className="when">Apr 2025 to now</span>
              <h3>NameDrop</h3>
              <p className="title">Developer</p>
              <p>
                I own the React Native app on Android and iOS (Expo + EAS), from planning and UI
                through testing, releases and maintenance.
              </p>
              <p>
                The interesting part was payments. The web product ran on Stripe; I adapted that
                subscription model to <strong>Google Play Subscriptions</strong>, writing the
                backend logic and the <strong>Google Cloud Pub/Sub</strong> handling for every
                lifecycle event.
              </p>
              <p>
                I also run the Android releases in Play Console (internal testing, build config,
                production rollouts) and built OAuth, onboarding, profiles, audio features and
                Firebase Analytics on top of the existing REST APIs.
              </p>
              <p className="tags">React Native · Expo/EAS · Play Console · Pub/Sub · Stripe · Firebase</p>
            </div>
            <div className="role-demo">
              <SubscriptionPhone />
              <p className="demo-cap">How subscription events flow through the backend. Illustration.</p>
            </div>
          </Reveal>

          <Reveal className="role">
            <span className="tl-node" />
            <div className="role-text">
              <span className="when">Jun 2024 to Apr 2025</span>
              <h3>Full Circle Realty Co</h3>
              <p className="title">Software Development Engineer</p>
              <p>
                I built audio pipelines using <strong>speech-to-text and text-to-speech</strong> to
                transcribe and stream audio, turning raw recordings into structured, searchable
                records. Transcription, processing and indexing ran as{" "}
                <strong>background jobs</strong>, so long files were handled asynchronously without
                blocking the apps.
              </p>
              <p>
                On top of that data I implemented <strong>LLM and RAG workflows</strong> on a vector
                database for semantic retrieval and context-aware answers.
              </p>
              <p>
                Alongside that I shipped features, integrations and fixes across{" "}
                <strong>two live React Native apps</strong>, made the technical calls, and handled
                production issues. Storage, auth and deployment ran on AWS.
              </p>
              <p className="tags">STT / TTS · Audio streaming · Background jobs · RAG · Vector DB · React Native · AWS</p>
            </div>
            <div className="role-demo">
              <AudioPipeline />
              <p className="demo-cap">Audio in, structured data out. Illustrative example.</p>
            </div>
          </Reveal>

          <Reveal className="role compact">
            <span className="tl-node" />
            <div className="role-text">
              <span className="when">Mar 2024 to Jun 2024</span>
              <h3>Post Daily</h3>
              <p className="title">Full Stack Developer Intern</p>
              <p>
                Where it started: LLM-powered tools in Python and LangChain, fed by Selenium and
                API-based data collection, deployed end to end.
              </p>
              <p className="tags">Python · LangChain · Selenium</p>
            </div>
          </Reveal>

          <Reveal className="role compact">
            <span className="tl-node hollow" />
            <div className="role-text">
              <span className="when">2019 to 2023</span>
              <h3>Narula Institute of Technology</h3>
              <p className="title">B.Tech, Information Technology · Kolkata</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
