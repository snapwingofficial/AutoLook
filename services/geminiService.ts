import { GoogleGenAI } from "@google/genai";
import { VehicleInfo, LookupCategory, LookupResult } from "../types";

export const performLookup = async (
  vehicle: VehicleInfo, 
  category: LookupCategory,
  subCategory?: string
): Promise<LookupResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const vehicleStr = `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.variant}`;
  const brandPref = vehicle.preferredBrand ? `**${vehicle.preferredBrand}**` : "Primary Brand";

  let prompt = `Act as a senior automotive parts expert. Provide a BRIEF answer for a mechanic. 
  Vehicle: ${vehicleStr}
  Format: Use a Markdown Table for technical specs. No conversational filler.
  Requirement: ALWAYS provide a primary number and an alternative/cross-reference number (e.g., "Alt: **C-806**").
  
  `;

  switch (category) {
    case LookupCategory.PARTS:
      if (subCategory && subCategory !== 'All') {
        prompt += `Provide exact part numbers for: **${subCategory}**. `;
        
        // Specialized headers for common mechanic lookups
        if (subCategory === 'Wiper Blades') {
          prompt += `
          Use this table format:
          | Position | Size (Inches) | Primary # (${brandPref}) | Alternative (Alt) |
          | :--- | :--- | :--- | :--- |`;
        } else if (subCategory === 'Spark Plugs') {
          prompt += `
          Use this table format:
          | Component | Primary # (${brandPref}) | Alt (Cross-Ref) | Gap Spec | Qty |
          | :--- | :--- | :--- | :--- | :--- |`;
        } else if (subCategory === 'Brake Pads' || subCategory === 'Brake Shoe' || subCategory === 'Brake Pads & Rotors') {
          prompt += `
          Use this table format:
          | Position | Component | Primary # (${brandPref}) | Alt (Cross-Ref) | Notes |
          | :--- | :--- | :--- | :--- | :--- |`;
        } else if (subCategory === 'Fluids & Capacities') {
          prompt += `
          Use this table format:
          | System | Fluid Type / Spec | Capacity | Alternative (Alt) |
          | :--- | :--- | :--- | :--- |`;
        } else {
          prompt += `
          Use this table format:
          | Component | Primary Number (${brandPref}) | Alternative (Alt) | Key Specs |
          | :--- | :--- | :--- | :--- |`;
        }
      } else {
        prompt += `Provide a concise list of high-frequency service parts. 
        Focus on ${brandPref} if specified.
        Use this table format:
        | Component | Part Number (${brandPref}) | Alternative (Alt) | Notes |
        | :--- | :--- | :--- | :--- |`;
      }
      break;
    case LookupCategory.BATTERY:
      prompt += `Provide essential battery data in a table:
      | Metric | Specification | Alternative / Cross-Ref |
      | :--- | :--- | :--- |
      | Group Size | | |
      | CCA | | |
      | Polarity | | |
      | Location | | |
      | Primary P/N | | |`;
      break;
    case LookupCategory.TIRES:
      prompt += `Provide critical wheel/tire data in a table:
      | Specification | Factory Value | Alternative / Note |
      | :--- | :--- | :--- |
      | Tire Size | | |
      | Front PSI | | |
      | Rear PSI | | |
      | Lug Nut Torque | | |
      | Bolt Pattern | | |`;
      break;
    default:
      prompt += `Provide brief technical specs for ${vehicleStr} in a table.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
      },
    });

    const text = response.text || "No information found.";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return {
      text,
      sources,
      timestamp: Date.now(),
      vehicle,
      category,
      subCategory
    };
  } catch (error) {
    console.error("Gemini Lookup Error:", error);
    throw new Error("Failed to retrieve data. Check your connection.");
  }
};