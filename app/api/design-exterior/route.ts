import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File;
    const service = formData.get("service") as string;

    if (!file) return NextResponse.json({ error: "No image found" }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

    const model = genAI.getGenerativeModel({ 
      model: "gemini-3-pro-image-preview", 
      generationConfig: {
        // @ts-ignore
        responseModalities: ["IMAGE"], 
      }
    });

    const prompt = `
      Renovate this building.
      Task: Replace the existing ${service} with a modern, high-quality version.
      Style: Photorealistic, architectural digest quality.
      Constraint: Maintain the exact camera angle, lighting, and perspective of the original photo.
    `;

    console.log("Sending request to Gemini 3 Pro...");

    const result = await model.generateContent([
      { inlineData: { data: base64Data, mimeType: file.type } },
      prompt
    ]);

    const response = await result.response;
    const parts = response.candidates?.[0]?.content?.parts;

    if (!parts || parts.length === 0) {
      throw new Error("Gemini 3 received the request but returned no content.");
    }

    // FIX: Safer check for the image part
    const imageOutput = parts.find((part) => part.inlineData);

    if (imageOutput && imageOutput.inlineData) {
      // We use optional chaining (?.) to satisfy TypeScript
      const mimeType = imageOutput.inlineData.mimeType || "image/png";
      const imageData = imageOutput.inlineData.data;
      const dataUrl = `data:${mimeType};base64,${imageData}`;
      return NextResponse.json({ success: true, url: dataUrl });
    }

    const textOutput = parts.find((part) => part.text);
    if (textOutput) {
       console.log("Gemini 3 Refusal:", textOutput.text);
       return NextResponse.json(
         { error: `The AI refused to edit this image: "${textOutput.text}"` }, 
         { status: 422 }
       );
    }

    throw new Error("Unknown error: No image or text found.");

  } catch (error: any) {
    console.error("Gemini 3 Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}