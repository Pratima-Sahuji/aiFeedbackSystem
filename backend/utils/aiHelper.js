const fetch = require("node-fetch");

require("dotenv").config();

const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1', 
  apiKey: process.env.HUGGINGFACE_API_TOKEN,
});

/**
 * Send customer review to AI and get structured outputs
 * @param {string} review - Customer review text
 * @returns {Promise<{ aiResponse: string, summary: string, recommendedAction: string }>}
 */
async function getAIReviewOutputs(review) {
  try {
    
    const systemMessage = `You are a professional customer service AI. You analyze reviews and generate ORIGINAL responses. You NEVER copy or echo customer text. You always paraphrase and interpret.`;

    const prompt = `TASK: Analyze the customer review below and generate THREE outputs. You MUST use your own words - NEVER copy the customer's text.

FORBIDDEN (DO NOT DO THIS):
❌ Summary: "bad product and late delivery" (copying customer words)
❌ Action: "Review content: bad product and late delivery" (copying with prefix)
✅ CORRECT: Summary: "Customer reported product quality issues and shipping delays"
✅ CORRECT: Action: "Investigate product quality complaint and review shipping process"

REQUIRED OUTPUT FORMAT:
Response: [Original friendly message TO the customer - address their concern personally]
Summary: [Paraphrase the core issue in YOUR OWN WORDS - interpret, don't copy]
Action: [Specific admin action - be concrete and actionable]

CORRECT EXAMPLES:

Example 1 - Short negative review:
REVIEW: "bad product and late delivery"
Response: We sincerely apologize for both the product quality issue and the delivery delay. We take your concerns seriously and would like to make this right. Please contact us so we can resolve this immediately.
Summary: Customer experienced product quality problems combined with shipping delays
Action: Initiate quality control review of the product batch and investigate shipping timeline - offer refund or replacement

Example 2 - Very short review:
REVIEW: "good but late delivery"
Response: Thank you for your feedback! We're glad you liked the product, but we sincerely apologize for the delivery delay. We're working to improve our shipping processes.
Summary: Positive product feedback but customer experienced delayed shipment
Action: Review shipping timeline for this order and contact logistics team to identify delay cause

Example 3 - Minimal feedback:
REVIEW: "terrible service"
Response: We're deeply sorry to hear about your experience. Your feedback is crucial to us. Could you share more details so we can address this right away?
Summary: Customer expressed severe dissatisfaction with service quality
Action: Escalate to customer service manager for urgent follow-up call within 24 hours to understand specific issues

Example 4 - Positive:
REVIEW: "Love it! Fast shipping and great quality. Will order again."
Response: We're thrilled you're happy with your purchase! Thank you for choosing us, and we look forward to serving you again soon.
Summary: Highly positive feedback emphasizing delivery speed and product quality satisfaction
Action: No action required - positive review, consider featuring in testimonials or marketing materials

NOW PROCESS THIS REVIEW:
REVIEW: ${review}

Remember: Use YOUR OWN WORDS. Paraphrase everything. Never copy customer text.

OUTPUT:`;

    const completion = await client.chat.completions.create({
      model: 'Qwen/Qwen3-8B:nscale', 
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: prompt },
      ],
      max_tokens: 400,
      temperature: 0.7,
    });

    
    const text = completion.choices?.[0]?.message?.content;

    if (!text) throw new Error('No AI text returned');

   
    const response = text.match(/Response:\s*([\s\S]*?)\nSummary:/i)?.[1]?.trim();
    const summary = text.match(/Summary:\s*([\s\S]*?)\nAction:/i)?.[1]?.trim();
    const action = text.match(/Action:\s*([\s\S]*)/i)?.[1]?.trim();

    return {
      aiResponse: response || 'Thanks for your feedback!',
      summary: summary || review.slice(0, 100),
      recommendedAction: action || 'Follow up with the customer.',
    };
  } catch (err) {
    console.error('AI ERROR:', err.message);

    return {
      aiResponse: 'Sorry, AI could not generate a response.',
      summary: review.slice(0, 100),
      recommendedAction: 'Review the customer concern manually.',
    };
  }
}


module.exports = { getAIReviewOutputs };