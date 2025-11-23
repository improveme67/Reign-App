
import { GoogleGenAI } from "@google/genai";
import { Bid } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateProposal = async (bid: Bid, estimate: any): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "Error: API Key missing.";

  const taskSummary = bid.workload.map(w => `- ${w.task} at ${w.location}: Using ${w.tool} (${w.variation}) - ${w.quantity} ${w.quantityUnit}`).join('\n');

  const prompt = `
    You are a professional cleaning estimator using the Janitors Workload Calculator model.
    Create a detailed cleaning proposal.
    
    Client: ${bid.clientName}
    Frequency: ${bid.frequency}
    
    Detailed Workload Specification:
    ${taskSummary}
    
    Financials:
    - Labor Hours/Visit: ${estimate.totalHoursPerVisit.toFixed(2)}
    - Price/Visit: $${estimate.totalPricePerVisit.toFixed(2)}
    - Monthly: $${estimate.monthlyPrice.toFixed(2)}
    
    Structure:
    1. Executive Summary
    2. Scope of Work (Group tasks logically, mention specific tools/methods to sound technical and professional)
    3. Investment (Pricing)
    4. Call to Action
    
    Format as Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "Could not generate proposal.";
  } catch (error) {
    console.error("Gemini Proposal Error:", error);
    return "An error occurred while generating the proposal.";
  }
};

export const auditBid = async (bid: Bid, estimate: any): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "Error: API Key missing.";

  const prompt = `
    Audit this cleaning workload calculation based on general industry standards (like ISSA 612) and the SHARP Janitors Workload Calculator guidelines.
    
    Total Labor Hours: ${estimate.totalHoursPerVisit.toFixed(2)}
    
    Tasks:
    ${bid.workload.map(w => `[${w.task}] Loc: ${w.location}, Tool: ${w.tool}, Var: ${w.variation}, Qty: ${w.quantity} ${w.quantityUnit} -> ${w.hours} hrs`).join('\n')}
    
    Provide an analysis:
    1. Are the production rates (time calculated) realistic for these specific tasks?
    2. Flag any task that seems to have too little or too much time allocated.
    3. Suggest ergonomic improvements based on the tools listed (e.g. "Consider using a backpack vacuum instead of upright for large carpeted areas to reduce fatigue").
    
    Be concise.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "Could not audit bid.";
  } catch (error) {
    console.error("Gemini Audit Error:", error);
    return "An error occurred while auditing the bid.";
  }
};
