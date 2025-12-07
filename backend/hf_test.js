const getAIReviewOutputs = require('./utils/aiHelper.js').getAIReviewOutputs;

async function run() {
  const review = "The product arrived late and the packaging was damaged, but the item itself works fine.";

  const result = await getAIReviewOutputs(review);

  console.log("AI Response:", result.aiResponse);
  console.log("Summary:", result.summary);
  console.log("Recommended Action:", result.recommendedAction);
}

run();

