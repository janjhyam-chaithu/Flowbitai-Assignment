import Groq from 'groq-sdk';
import pdf from 'pdf-parse';

// ... (groq instantiation and prompt are the same as before) ...
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const prompt = `
  You are an expert AI assistant that extracts structured data from invoice text.
  Your task is to analyze the provided text and return a single, valid JSON object.

  **CRITICAL RULES:**
  1. Your entire response MUST be the JSON object and nothing else. Do not include any introductory text, explanations, or markdown formatting like \`\`\`json.
  2. The JSON object must follow the exact structure provided below.
  3. If a value for a specific field is not found in the invoice text, you MUST include the key for that field and use a value of \`null\`. **DO NOT OMIT ANY KEYS.**
  4. Ensure all fields that are numbers (like total, quantity, unitPrice) are formatted as JSON numbers, not strings.

  **JSON Structure:**
  {
    "vendor": { "name": "string | null", "address": "string | null", "taxId": "string | null" },
    "invoice": {
      "number": "string | null",
      "date": "string | null",
      "currency": "string | null",
      "subtotal": "number | null",
      "taxPercent": "number | null",
      "total": "number | null",
      "poNumber": "string | null",
      "poDate": "string | null",
      "lineItems": [{ "description": "string", "unitPrice": "number | null", "quantity": "number | null", "total": "number" }]
    }
  }
`;

// This is our template/default structure
const createDefaultInvoiceStructure = () => ({
  vendor: { name: null, address: null, taxId: null },
  invoice: {
    number: null, date: null, currency: null,
    subtotal: null, taxPercent: null, total: null,
    poNumber: null, poDate: null, lineItems: [],
  },
});

export const extractWithGroq = async (pdfBuffer: Buffer) => {
  try {
    const pdfData = await pdf(pdfBuffer);
    const invoiceText = pdfData.text;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: `Here is the invoice text:\n\n${invoiceText}` },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0,
      response_format: { type: 'json_object' },
    });

    const responseContent = chatCompletion.choices[0]?.message?.content;
    if (!responseContent) throw new Error('Groq returned an empty response.');

    const aiJson = JSON.parse(responseContent);
    const defaultStructure = createDefaultInvoiceStructure();

    // Deep merge the AI response onto our default structure
    const finalData = {
      vendor: { ...defaultStructure.vendor, ...aiJson.vendor },
      invoice: { ...defaultStructure.invoice, ...aiJson.invoice },
    };

    return finalData;

  } catch (error) {
    console.error('Error extracting data from Groq:', error);
    throw new Error('Failed to extract data using the Groq model.');
  }
};