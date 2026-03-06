import { pipeline } from "@huggingface/transformers";

/**
 * Unable to load audio from path/URL since `AudioContext` is not available in your environment.
 * Instead, audio data should be passed directly to the pipeline/processor.

 * @see https://huggingface.co/docs/transformers.js/guides/node-audio-processing.
 */
import * as wavefile from "wavefile";

self.onmessage = async function (event: MessageEvent<string>) {
  try {
    const transcriber = await pipeline(
      "automatic-speech-recognition",
      "onnx-community/whisper-tiny.en",
      { device: "webgpu" }
    );

    // const url = event.data;
    const url =
      "https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/jfk.wav";
    const arrayBuffer = await fetch(url).then((x) => x.arrayBuffer());
    const buffer = Buffer.from(new Uint8Array(arrayBuffer));

    // Read .wav file and convert it to required format
    const wav = new wavefile.WaveFile(buffer);
    wav.toBitDepth("32f"); // Pipeline expects input as a Float32Array
    wav.toSampleRate(16000); // Whisper expects audio with a sampling rate of 16000
    let audioData = wav.getSamples();
    if (Array.isArray(audioData)) {
      if (audioData.length > 1) {
        const SCALING_FACTOR = Math.sqrt(2);

        // Merge channels (into first channel to save memory)
        for (let i = 0; i < audioData[0].length; ++i) {
          audioData[0][i] =
            (SCALING_FACTOR * (audioData[0][i] + audioData[1][i])) / 2;
        }
      }

      // Select first channel
      audioData = audioData[0];
    }

    const start = performance.now();
    const output = await transcriber(audioData);
    const end = performance.now();
    console.log(`Execution duration: ${(end - start) / 1000} seconds`);

    self.postMessage(output);
  } catch (error) {
    const message = (error as Error).message || "An error occurred during processing.";
    console.error(message);
    self.postMessage({ text: message });
  }
};
