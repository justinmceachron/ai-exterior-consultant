import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const maxDuration = 60; // Allow 60 seconds for image generation

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File;
    const service = formData.get("service") as string;

    if (!file) return NextResponse.json({ error: "No image found" }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    // 1. Initialize SDK
    // Ensure your .env.local file has GOOGLE_API_KEY=AIzaSy...
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

    // 2. Use the Gemini 3 Pro Image Preview Model
    // This model is specifically optimized for "Nano Banana" image editing workflows
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3-pro-image-preview", 
      generationConfig: {
        // This parameter tells Gemini 3 to return an image, not just text description
        // @ts-ignore - The SDK types might lag behind the bleeding edge API, so we ignore TS check here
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

    // 3. Generate Content
    const result = await model.generateContent([
      { inlineData: { data: base64Data, mimeType: file.type } },
      prompt
    ]);

    const response = await result.response;
    
    // 4. Extract Image from Response
    // Gemini 3 returns the image in the 'candidates' array, usually as the first part
    const parts = response.candidates?.[0]?.content?.parts;

    if (!parts || parts.length === 0) {
      throw new Error("Gemini 3 received the request but returned no content. (Likely safety block)");
    }

    // Look for the part that contains inline_data (the image)
    const imageOutput = parts.find((part) => part.inlineData);

    if (imageOutput) {
      const mimeType = imageOutput.inlineData.mimeType || "image/png";
      const imageData = imageOutput.inlineData.data;
      const dataUrl = `data:${mimeType};base64,${imageData}`;
      return NextResponse.json({ success: true, url: dataUrl });
    }

    // Handle Text Refusal (if the model refuses to edit)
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
    // Return the actual error message to the frontend for debugging
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}