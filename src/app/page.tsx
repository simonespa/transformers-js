"use client";

import styles from "./page.module.css";
import { useEffect, useRef } from "react";

export default function Home() {
  const workerRef = useRef<Worker | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const outputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      workerRef.current = new Worker(new URL('../workers/transformers.ts', import.meta.url));

      workerRef.current.onmessage = function (e) {
        if (outputRef.current) {
          outputRef.current.value = e.data;
        }
      };

      workerRef.current.onmessage = function (e) {
        if (outputRef.current) {
          if (typeof e.data.text === "string") {
            outputRef.current.value = e.data.text.trim();
          } else {
            outputRef.current.value = ""
          }
        }
      };

      workerRef.current.onerror = (error) => {
        if (outputRef.current) {
          outputRef.current.value = error.message || "An error occurred during processing.";
        }
        console.error('Worker error:', error);
      };

      return () => {
        if (workerRef.current) {
          workerRef.current.terminate();
        }
      };
    }
  }, []);

  const submitButtonHandler = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!inputRef.current) return;
    const url = inputRef.current.value.trim();
    if (outputRef.current) {
      outputRef.current.value = "Processing...";
    }
    if (workerRef.current) {
      workerRef.current.postMessage(url);
    }
  };

  function keyDownHandler(event: React.KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Enter") {
      event.preventDefault();
      if (buttonRef.current) {
        buttonRef.current.click();
      }
    }
  }

  return (
    <>
      <div className={styles.pageContainer}>
        <div className={styles.inputGroup}>
          <input
            className={styles.inputText}
            onKeyDown={keyDownHandler}
            type="text"
            ref={inputRef}
            placeholder="Paste URL here"
            autoComplete="off"
          />
          <button
            className={styles.submitButton}
            ref={buttonRef}
            onClick={submitButtonHandler}
          >
            Submit
          </button>
        </div>
        <textarea
          className={styles.outputArea}
          ref={outputRef}
          readOnly
          placeholder="Output will appear here"
        ></textarea>
      </div>
    </>
  );
}
