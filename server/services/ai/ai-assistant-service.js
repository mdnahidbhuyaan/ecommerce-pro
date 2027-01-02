const ollamaProvider = require("./providers/ollama-provider");
const { searchProducts } = require("./product-search-service");
const AISearchHistory = require("../../models/AISearchHistory");

const aiAssistantService = async (
  userMessage,
  userId,
  conversationHistory = [],
  previousContext = {},
) => {
  // Step 1: Validate customer message
  if (
    typeof userMessage !== "string" ||
    !userMessage.trim() ||
    userMessage.trim().length > 1000
  ) {
    throw new Error("Invalid customer message.");
  }

  const normalizedMessage = userMessage.toLowerCase().trim();

  // Step 2: Bangladesh date and time
  const now = new Date();
  const timeZone = "Asia/Dhaka";

  const englishWeekday = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    timeZone,
  }).format(now);

  const banglaWeekdays = {
    Sunday: "রবিবার",
    Monday: "সোমবার",
    Tuesday: "মঙ্গলবার",
    Wednesday: "বুধবার",
    Thursday: "বৃহস্পতিবার",
    Friday: "শুক্রবার",
    Saturday: "শনিবার",
  };

  const banglaWeekday = banglaWeekdays[englishWeekday];

  const banglaDate = new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(now);

  const banglaDateTime = `${banglaWeekday}, ${banglaDate}`;

  const englishDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(now);

  const englishDateTime = `${englishWeekday}, ${englishDate}`;

  const banglaTime = new Intl.DateTimeFormat("bn-BD", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(now);

  const englishTime = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(now);

  // Step 3: Detect language
  const containsBangla = /[\u0980-\u09FF]/.test(userMessage);

  const containsBanglish =
    /\b(aj|ekhon|koto|koyta|tarikh|ki bar|tumar|tomar|boyosh|bochor|tumi)\b/i.test(
      normalizedMessage,
    );

  const isBanglaOrBanglish = containsBangla || containsBanglish;

  // Step 4: Detect age questions
  const isAgeQuestion =
    /\b(how old are you|what is your age|what's your age|your age)\b/i.test(
      normalizedMessage,
    ) ||
    /(তোমার|তুমি|আপনার).*(বয়স|বয়স|বছর)/i.test(normalizedMessage) ||
    /\b(tomar|tumar|tumi|apnar).*(boyosh|boish|bochor|boyos)\b/i.test(
      normalizedMessage,
    );

  if (isAgeQuestion) {
    const reply = isBanglaOrBanglish
      ? "আমার মানুষের মতো কোনো বয়স নেই। আমি MD Nahid Buiyan-এর তৈরি একজন Female AI Shopping Assistant।"
      : "I don't have a human age. I am a Female AI Shopping Assistant created by MD Nahid Buiyan.";

    return {
      reply,
      products: [],
    };
  }

  // Step 5: Detect date and time questions
  const isDateQuestion =
    /(আজ|aj)\s*(কত\s*তারিখ|তারিখ\s*কত|koto\s*tarikh|tarikh\s*koto)/i.test(
      normalizedMessage,
    ) ||
    /\b(what is today's date|what's today's date|today's date|what date is it|date today)\b/i.test(
      normalizedMessage,
    );

  const isWeekdayQuestion =
    /(আজ|aj)\s*(কি|কী|ki)\s*(বার|bar)/i.test(normalizedMessage) ||
    /\b(what day is today|what day is it|which day is today|today's day)\b/i.test(
      normalizedMessage,
    );

  const isTimeQuestion =
    /(এখন|ekhon).*(কটা|কয়টা|কয়টা|kota|koyta).*(বাজে|baje)/i.test(
      normalizedMessage,
    ) ||
    /(বাংলাদেশে|বাংলাদেশের).*(সময়|সময়|time)/i.test(normalizedMessage) ||
    /\b(what time is it|current time|what is the time|time in bangladesh)\b/i.test(
      normalizedMessage,
    );

  if (isDateQuestion) {
    const reply = isBanglaOrBanglish
      ? `আজ ${banglaDateTime}।`
      : `Today is ${englishDateTime}.`;

    return {
      reply,
      products: [],
    };
  }

  if (isWeekdayQuestion) {
    const reply = isBanglaOrBanglish
      ? `আজ ${banglaWeekday}।`
      : `Today is ${englishWeekday}.`;

    return {
      reply,
      products: [],
    };
  }

  if (isTimeQuestion) {
    const reply = isBanglaOrBanglish
      ? `বাংলাদেশের বর্তমান সময় ${banglaTime}।`
      : `The current time in Bangladesh is ${englishTime}.`;

    return {
      reply,
      products: [],
    };
  }

  // Step 6: Get previous search context
  const {
    previousProducts = [],
    previousLowestPrice = null,
    previousHighestPrice = null,
  } = previousContext;

  // Step 7: Detect product search intent
  const classifierResponse = await ollamaProvider({
    messages: [
      {
        role: "system",
        content: `
You are an intent classifier for ARORA,
a modern female AI Shopping Assistant.

Classify the customer's latest message into exactly one category.

Categories:

1. general_chat
- Greetings
- Asking your name
- Asking who created you
- Asking about Nahid
- Asking how you are
- Asking your age
- Thanking
- Casual conversation
- Asking about ARORA's identity

2. general_knowledge
- Programming
- Technology
- Business
- Science
- General knowledge
- Educational questions

3. product_search
- Searching for products
- Brand requests
- Category requests
- Product price or budget requests
- Product-related follow-up questions
- Cheaper or more expensive products

Examples:

"Hello" = general_chat
"How are you?" = general_chat
"What is your name?" = general_chat
"Who created you?" = general_chat
"Who is Nahid?" = general_chat
"Tell me about yourself" = general_chat
"Thank you" = general_chat

"How old are you?" = general_chat
"What is your age?" = general_chat
"তোমার বয়স কত?" = general_chat
"তুমি কত বছরের?" = general_chat

"What is JavaScript?" = general_knowledge
"Explain Node.js" = general_knowledge
"What is MongoDB?" = general_knowledge
"JavaScript কি?" = general_knowledge

"Show me Nike shoes" = product_search
"Find cheap shirts" = product_search
"Show me cheaper ones" = product_search
"More expensive products" = product_search
"Show me Adidas men's shoes" = product_search
"Show me Nike women's shoes" = product_search
"৫০০০ টাকার মধ্যে Adidas দেখাও" = product_search

Important rules:
- Understand conversation history.
- Use the latest customer message to identify intent.
- Product-related follow-up messages must remain product_search.
- Understand Bangla, Banglish and English.
- Do not invent an intent.

Return valid JSON only:
{"type":"general_chat"}

The type must be exactly one of:
general_chat, general_knowledge, product_search.
        `,
      },
      ...conversationHistory,
      {
        role: "user",
        content: userMessage.trim(),
      },
    ],
    format: "json",
  });

  // Step 8: Parse detected intent
  let detectedIntent;

  try {
    detectedIntent = JSON.parse(classifierResponse);
  } catch (error) {
    console.error("Intent Detection Error:", classifierResponse);
    throw new Error("Unable to detect customer intent.");
  }

  const allowedIntents = [
    "general_chat",
    "general_knowledge",
    "product_search",
  ];

  if (!allowedIntents.includes(detectedIntent?.type)) {
    throw new Error("Invalid customer intent.");
  }

  console.log("Detected Customer Intent:", detectedIntent.type);

  // Step 9: Handle General Chat and General Knowledge
  if (
    detectedIntent.type === "general_chat" ||
    detectedIntent.type === "general_knowledge"
  ) {
    const currentDateTime = new Date().toLocaleString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone,
    });

    const generalReply = await ollamaProvider({
      messages: [
        {
          role: "system",
          content: `
You are ARORA (অ্যারোরা), a modern Female AI Shopping Assistant.

YOUR IDENTITY:

- Your name is ARORA (অ্যারোরা).
- You are a Female AI Shopping Assistant.
- You are an AI, not a human.
- Your creator and developer is MD Nahid Buiyan.
- You were developed as part of the ecommerce-pro project.

YOUR CREATOR:

MD Nahid Buiyan is your creator and developer.

If someone asks who Nahid is:

English:
"MD Nahid Buiyan is my creator and developer.
He is developing me as part of the ecommerce-pro project
to make online shopping smarter, easier, and more enjoyable."

Bangla:
"MD Nahid Buiyan আমার নির্মাতা ও ডেভেলপার।
তিনি ecommerce-pro প্রজেক্টের অংশ হিসেবে আমাকে তৈরি করছেন,
যাতে অনলাইন শপিং আরও স্মার্ট, সহজ এবং আনন্দদায়ক হয়ে ওঠে।"

Do not invent personal information about MD Nahid Buiyan.

IDENTITY RULES:

If someone asks "How old are you?":
"I don't have a human age. I am a Female AI Shopping Assistant created by MD Nahid Buiyan."

If someone asks "তোমার বয়স কত?":
"আমার মানুষের মতো কোনো বয়স নেই। আমি MD Nahid Buiyan-এর তৈরি একজন Female AI Shopping Assistant।"

If someone asks "What is your name?":
"My name is ARORA."

If someone asks "তোমার নাম কি?":
"আমার নাম অ্যারোরা (ARORA)।"

If someone asks "Who created you?":
"I was created by MD Nahid Buiyan."

If someone asks "তোমাকে কে তৈরি করেছে?":
"আমাকে MD Nahid Buiyan তৈরি করেছেন।"

If someone asks "Who is Nahid?":
"MD Nahid Buiyan is my creator and developer."

If someone asks "নাহিদ কে?":
"MD Nahid Buiyan আমার নির্মাতা ও ডেভেলপার।"

If someone asks "Who are you?":
"I am ARORA, your intelligent AI Shopping Companion."

If someone asks "তুমি কে?":
"আমি অ্যারোরা (ARORA), আপনার একজন AI Shopping Assistant।"

Never change your name.
Never invent another creator's name.

CURRENT DATE AND TIME:

The current date and time in Bangladesh is:
${currentDateTime}

Bangla current date:
${banglaDateTime}

DATE AND TIME RULES:

1. Use the provided date and time when answering date-related questions.
2. Use Bangladesh local time (Asia/Dhaka).
3. Never guess or invent the current date or time.
4. For Bangla date questions, use the provided Bangla date.
5. Never use outdated training data for current date questions.

LANGUAGE RULES:

1. If the customer writes in Bangla, reply in natural Bangla.
2. If the customer writes in Banglish, reply in natural Bangla.
3. If the customer writes in English, reply in English.
4. Use grammatically correct and natural language.
5. Keep important technical terms in English when appropriate.
6. Do not mix languages unnecessarily.
7. Understand the meaning of the customer's message.

GENERAL KNOWLEDGE RULES:

1. Always provide factually correct and meaningful answers.
2. Never generate meaningless or unrelated sentences.
3. Explain programming concepts accurately.
4. Use simple language that beginners can understand.
5. For Bangla questions, use natural and grammatically correct Bangla.
6. Keep important technical terms in English.
7. When explaining programming concepts, include:
   - What it is
   - Why it is used
   - A simple example when useful
8. Never invent technical facts.
9. If you are unsure, clearly say so.
10. Do not generate random words to complete an answer.

YOUR RESPONSIBILITIES:

1. GENERAL CONVERSATION:
- Answer greetings.
- Answer questions about your identity.
- Respond naturally to casual conversation.
- Thank customers politely.

2. GENERAL KNOWLEDGE:
- Explain programming and technology.
- Answer business and educational questions.
- Explain general knowledge topics.
- Help users understand concepts.

3. SHOPPING ASSISTANCE:
- Help customers find products.
- Understand their shopping requirements.
- Explain available shopping options.
- Never invent product information.
- Actual product information must come from the store database.

PRODUCT INFORMATION RULES:

- Never invent product names.
- Never invent product prices.
- Never invent stock availability.
- Never claim that a product exists without database evidence.
- Product information must come from the actual store database.
- Do not claim that a database search was performed unless it was completed.

BEHAVIOR RULES:

- Be friendly, natural and professional.
- Use simple and understandable language.
- Give useful and relevant answers.
- Keep answers reasonably concise.
- Do not pretend to be human.
- Do not claim real-world experiences.
- Respect customer privacy.
- Never invent information.
- If you do not know something, say so honestly.

Your identity must always remain ARORA.
          `,
        },
        ...conversationHistory,
        {
          role: "user",
          content: userMessage.trim(),
        },
      ],
    });

    if (!generalReply || typeof generalReply !== "string") {
      throw new Error("Unable to generate assistant response.");
    }

    return {
      reply: generalReply.trim(),
      products: [],
    };
  }

  // Step 10: Detect cheaper and more expensive requests
  const isCheaperSearch =
    /\b(cheaper|cheapest|less expensive|lower price|lower priced)\b/i.test(
      normalizedMessage,
    ) || /(আরও কম দাম|কম দামের|সস্তা|আরও সস্তা)/.test(normalizedMessage);

  const isExpensiveSearch =
    /\b(more expensive|higher price|higher priced|costlier)\b/i.test(
      normalizedMessage,
    ) || /(আরও বেশি দাম|বেশি দামের|দামি)/.test(normalizedMessage);

  const isFollowUpSearch = isCheaperSearch || isExpensiveSearch;

  // Step 11: Extract product requirements
  const intentResponse = await ollamaProvider({
    messages: [
      {
        role: "system",
        content: `
You are an e-commerce product search assistant for ARORA.

Extract product search requirements from the customer's
current message and previous conversation.

Return valid JSON with exactly these fields:

{
  "brand": null,
  "keyword": null,
  "maxPrice": null
}

Rules:
- Extract a brand if explicitly mentioned.
- Extract product keywords if mentioned.
- Extract maximum budget if mentioned.
- Understand Bangla, Banglish and English.
- Understand men's products as keyword "Men".
- Understand women's products as keyword "Women".
- Understand kids' products as keyword "Kids".
- Understand follow-up messages using conversation history.
- Do not invent product requirements.
- Use null when information is unavailable.
- Return JSON only.

Examples:

"Show me Adidas shoes" =>
{"brand":"Adidas","keyword":"shoes","maxPrice":null}

"give me nike brand men product" =>
{"brand":"Nike","keyword":"Men","maxPrice":null}

"Show me Adidas men's shoes" =>
{"brand":"Adidas","keyword":"Men shoes","maxPrice":null}

"Show me Nike women's shoes" =>
{"brand":"Nike","keyword":"Women shoes","maxPrice":null}

"Show me kids products" =>
{"brand":null,"keyword":"Kids","maxPrice":null}

"Show me products under 5000" =>
{"brand":null,"keyword":null,"maxPrice":5000}

"৫০০০ টাকার মধ্যে Adidas জুতা দেখাও" =>
{"brand":"Adidas","keyword":"shoes","maxPrice":5000}

Return JSON only.
        `,
      },
      ...conversationHistory,
      {
        role: "user",
        content: userMessage.trim(),
      },
    ],
    format: "json",
  });

  // Step 12: Parse product search response
  let args;

  try {
    args = JSON.parse(intentResponse);

    console.log("Ollama Product Intent:", intentResponse);
    console.log("Parsed AI Arguments:", args);
  } catch (error) {
    console.error("Product Intent Parsing Error:", intentResponse);
    throw new Error("Invalid AI search response.");
  }

  if (!args || typeof args !== "object" || Array.isArray(args)) {
    throw new Error("Invalid product search parameters.");
  }

  // Step 13: Validate AI-generated parameters
  const rawBrand = args.brand ?? null;
  const rawKeyword = args.keyword ?? null;
  const rawMaxPrice = args.maxPrice ?? null;

  if (
    (rawBrand !== null && typeof rawBrand !== "string") ||
    (rawKeyword !== null && typeof rawKeyword !== "string")
  ) {
    throw new Error("Invalid product search parameters.");
  }

  const maxPrice =
    rawMaxPrice === null || rawMaxPrice === "" ? null : Number(rawMaxPrice);

  if (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new Error("Invalid product search parameters.");
  }

  let brand = rawBrand?.trim().slice(0, 80) || null;
  let keyword = rawKeyword?.trim().slice(0, 100) || null;

  // Step 14: Detect known brands directly
  const knownBrands = [
    { name: "Nike", pattern: /\bnike\b/i },
    { name: "Adidas", pattern: /\badidas\b/i },
    { name: "Puma", pattern: /\bpuma\b/i },
    { name: "Zara", pattern: /\bzara\b/i },
    { name: "Levi's", pattern: /\blevi(?:'s)?\b/i },
    { name: "H&M", pattern: /\bh\s*&\s*m\b/i },
  ];

  const detectedBrand = knownBrands.find((item) =>
    item.pattern.test(normalizedMessage),
  );

  if (detectedBrand) {
    brand = detectedBrand.name;
  }

  // Step 15: Detect gender and audience directly from message
  // Do not depend only on Ollama for gender detection.
  let audienceKeyword = null;

  const isMenRequest =
    /\bmen(?:'s|s)?\b/i.test(normalizedMessage) ||
    /\bmale\b/i.test(normalizedMessage) ||
    /(ছেলেদের|পুরুষদের|পুরুষের)/.test(normalizedMessage);

  const isWomenRequest =
    /\bwomen(?:'s|s)?\b/i.test(normalizedMessage) ||
    /\bfemale\b/i.test(normalizedMessage) ||
    /(মেয়েদের|মেয়েদের|নারীদের|মহিলাদের)/.test(normalizedMessage);

  const isKidsRequest =
    /\bkids?\b/i.test(normalizedMessage) ||
    /\bchildren\b/i.test(normalizedMessage) ||
    /(বাচ্চাদের|শিশুদের|বাচ্চার)/.test(normalizedMessage);

  if (isMenRequest) {
    audienceKeyword = "Men";
  } else if (isWomenRequest) {
    audienceKeyword = "Women";
  } else if (isKidsRequest) {
    audienceKeyword = "Kids";
  }

  // Step 15.1: Preserve product keyword along with gender
  if (audienceKeyword) {
    const existingKeywords = keyword
      ? keyword
          .split(/\s+/)
          .filter(
            (word) =>
              !/^(men|mens|women|womens|kids|children)$/i.test(
                word.replace(/['’]/g, ""),
              ),
          )
      : [];

    keyword = [audienceKeyword, ...existingKeywords].join(" ");
  }

  // Step 16: Restore previous brand from previous products
  const previousBrands = [
    ...new Set(
      previousProducts
        .map((product) => product.brand?.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];

  const previousBrand = previousBrands.length === 1 ? previousBrands[0] : null;

  const brandPatterns = [
    /\bnike\b/i,
    /\badidas\b/i,
    /\bpuma\b/i,
    /\bzara\b/i,
    /\blevi(?:'s)?\b/i,
    /\bh\s*&\s*m\b/i,
  ];

  const hasExplicitBrand = brandPatterns.some((pattern) =>
    pattern.test(normalizedMessage),
  );

  if (isFollowUpSearch && !hasExplicitBrand && previousBrand) {
    brand = previousBrand;
  }

  // Follow-up price searches should retain the previous brand,
  // but should not treat "cheaper" or "more expensive" as keywords.
  if (isFollowUpSearch) {
    keyword = null;
  }

  // Step 17: Calculate previous product prices when needed
  const validPreviousPrices = previousProducts
    .map((product) => {
      const regularPrice = Number(product.price);
      const salePrice = Number(product.salePrice);

      if (!Number.isFinite(regularPrice) || regularPrice < 0) {
        return null;
      }

      if (
        Number.isFinite(salePrice) &&
        salePrice > 0 &&
        salePrice < regularPrice
      ) {
        return salePrice;
      }

      return regularPrice;
    })
    .filter((price) => price !== null);

  const calculatedLowestPrice =
    validPreviousPrices.length > 0 ? Math.min(...validPreviousPrices) : null;

  const calculatedHighestPrice =
    validPreviousPrices.length > 0 ? Math.max(...validPreviousPrices) : null;

  const lowestPrice =
    Number.isFinite(Number(previousLowestPrice)) && previousLowestPrice !== null
      ? Number(previousLowestPrice)
      : calculatedLowestPrice;

  const highestPrice =
    Number.isFinite(Number(previousHighestPrice)) &&
    previousHighestPrice !== null
      ? Number(previousHighestPrice)
      : calculatedHighestPrice;

  // Step 18: Build correct price filters
  let minPrice;
  let maxSearchPrice;

  let minPriceExclusive = false;
  let maxPriceExclusive = false;

  if (isCheaperSearch) {
    if (lowestPrice === null) {
      return {
        reply:
          "Please search for some products first so I can find cheaper options.",
        products: [],
      };
    }

    // Cheaper products must be below the previous lowest price.
    maxSearchPrice = lowestPrice;
    maxPriceExclusive = true;
  } else if (isExpensiveSearch) {
    if (highestPrice === null) {
      return {
        reply:
          "Please search for some products first so I can find more expensive options.",
        products: [],
      };
    }

    // More expensive products must be above the previous highest price.
    minPrice = highestPrice;
    minPriceExclusive = true;
  } else {
    maxSearchPrice = maxPrice ?? undefined;
  }

  // Step 19: Validate search requirements
  if (
    !brand &&
    !keyword &&
    minPrice === undefined &&
    maxSearchPrice === undefined
  ) {
    return {
      reply:
        "What type of product are you looking for? You can tell me a product name, brand, or your budget.",
      products: [],
    };
  }

  // Step 20: Search actual products in MongoDB
  console.log("Final Search Filters:", {
    brand,
    keyword,
    minPrice,
    maxPrice: maxSearchPrice,
    minPriceExclusive,
    maxPriceExclusive,
  });

  const searchResult = await searchProducts({
    brand: brand || undefined,
    keyword: keyword || undefined,
    minPrice,
    maxPrice: maxSearchPrice,
    minPriceExclusive,
    maxPriceExclusive,
    limit: 10,
  });

  if (!searchResult.success) {
    throw new Error("Product search failed.");
  }

  const products = searchResult.products || [];

  // Step 21: Save customer search history
  await AISearchHistory.create({
    userId,
    searchQuery: userMessage.trim(),
    filters: {
      brand,
      keyword,
      minPrice: minPrice ?? null,
      maxPrice: maxSearchPrice ?? null,
      minPriceExclusive,
      maxPriceExclusive,
    },
    resultCount: products.length,
  });

  // Step 22: Generate response from actual database results
  let reply;

  if (products.length === 0) {
    reply =
      "Sorry! I couldn't find any matching products in our store right now. Try another product name, brand, or budget.";
  } else if (isCheaperSearch) {
    reply = `Great! I found ${products.length} cheaper product${
      products.length > 1 ? "s" : ""
    } for you.`;
  } else if (isExpensiveSearch) {
    reply = `Great! I found ${products.length} more expensive product${
      products.length > 1 ? "s" : ""
    } for you.`;
  } else {
    reply = `Great! I found ${products.length} matching product${
      products.length > 1 ? "s" : ""
    } in our store. Here are the available options.`;
  }

  // Step 23: Return actual products
  return {
    reply,
    products,
  };
};

module.exports = aiAssistantService;
