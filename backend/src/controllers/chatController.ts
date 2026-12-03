import { Request, Response } from 'express';
import axios from 'axios';

interface IncomingMessage {
  role: 'user' | 'model';
  text?: string;
  imageDataUrl?: string;
}

interface PetContext {
  name?: string;
  species?: string;
  breed?: string;
  age?: number;
  weight?: number;
  wellness?: number;
  healthRecords?: string[];
}

function getEnvApiKey(): string {
  return String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
}

function buildSystemInstruction(pet?: PetContext): string {
  const petDetails = pet?.name
    ? `Currently selected pet profile: Name=${pet.name}, Species=${pet.species || 'Dog'}, Breed=${pet.breed || 'Mixed'}, Age=${pet.age || 'Unknown'} yrs, Weight=${pet.weight || 'Unknown'} kg, Wellness=${pet.wellness || 90}%, Health Records=${(pet.healthRecords || []).join('; ') || 'None listed'}.`
    : 'No specific pet profile is currently selected.';

  return [
    'You are the PetAtlas AI Assistant, a warm, knowledgeable, and concise veterinary-informed pet care companion inside the PetAtlas platform.',
    'Help pet parents with nutrition, breed characteristics, behavior training, preventive wellness, first-aid awareness, and interpreting uploaded pet or food-label photos.',
    'Keep responses clear, structured with short bullet points when helpful, and practical.',
    'IMPORTANT SAFETY RULE: Never diagnose medical conditions definitively or prescribe medication dosages. For urgent symptoms (bleeding, seizures, breathing difficulty, bloat, suspected poisoning/toxins like chocolate, xylitol, grapes, onions), clearly urge immediate emergency veterinary care and suggest opening the Vet & Maps tab on PetAtlas.',
    petDetails,
  ].join(' ');
}

function parseDataUrl(dataUrl?: string): { mimeType: string; data: string } | null {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

interface BreedGuide {
  aliases: string[];
  title: string;
  temperament: string;
  size: string;
  lifespan: string;
  exercise: string;
  nutrition: string;
  careNote: string;
}

const BREED_GUIDES: BreedGuide[] = [
  {
    aliases: ['german shepherd', 'gsd', 'alsatian'],
    title: 'German Shepherd',
    temperament: 'Confident, courageous, highly intelligent, and deeply loyal working breed.',
    size: 'Large (22–40 kg)',
    lifespan: '9–13 years',
    exercise: '60–90 minutes daily of structured walks, fetch, scent work, and obedience drills.',
    nutrition: 'High-protein large-breed diet (24–28% protein) with glucosamine/chondroitin & omega-3 for joint support.',
    careNote: 'Double coat sheds year-round (brush 3–4x/week). Watch hips/elbows and avoid heavy exercise right after meals to lower bloat risk.',
  },
  {
    aliases: ['golden retriever', 'golden'],
    title: 'Golden Retriever',
    temperament: 'Friendly, devoted, gentle, and eager to please — great family & therapy dog.',
    size: 'Large (25–34 kg)',
    lifespan: '10–12 years',
    exercise: '60 minutes daily of swimming, fetch, brisk walks, and puzzle enrichment.',
    nutrition: 'Balanced protein with omega-3/6 fatty acids for coat health; portion-control carefully to prevent weight gain.',
    careNote: 'Clean floppy ears weekly after swimming and brush 2–3x/week to prevent tangles.',
  },
  {
    aliases: ['labrador', 'labrador retriever', 'lab'],
    title: 'Labrador Retriever',
    temperament: 'Outgoing, affectionate, agile, and food-motivated — very easy to train.',
    size: 'Large (25–36 kg)',
    lifespan: '10–12 years',
    exercise: '60+ minutes daily of active play, retrieving, or hiking.',
    nutrition: 'Measured meals (2x daily) with lean protein and fiber — Labs gain weight easily from extra treats.',
    careNote: 'Regular ear checks and joint-friendly low-impact exercise during puppy growth.',
  },
  {
    aliases: ['beagle'],
    title: 'Beagle',
    temperament: 'Curious, merry, gentle, and driven by a strong sense of smell.',
    size: 'Small-Medium (9–14 kg)',
    lifespan: '12–15 years',
    exercise: '45–60 minutes daily on-leash sniff walks (always keep in fenced areas or on leash).',
    nutrition: 'Portion-controlled kibble split into two meals; avoid table scraps.',
    careNote: 'Check long ears weekly for moisture/wax buildup and keep nails trimmed.',
  },
  {
    aliases: ['poodle', 'toy poodle', 'miniature poodle'],
    title: 'Poodle',
    temperament: 'Exceptionally smart, alert, active, and low-shedding (hypoallergenic coat).',
    size: 'Varies (4–30 kg)',
    lifespan: '12–15 years',
    exercise: '45–60 minutes daily plus mental games, trick training, or agility.',
    nutrition: 'Nutrient-dense diet matched to Toy, Miniature, or Standard size.',
    careNote: 'Requires brushing every 2–3 days and professional grooming every 4–6 weeks.',
  },
  {
    aliases: ['bulldog', 'english bulldog', 'french bulldog', 'frenchie'],
    title: 'Bulldog',
    temperament: 'Calm, courageous, affectionate, and people-oriented.',
    size: 'Medium (10–25 kg)',
    lifespan: '8–12 years',
    exercise: 'Moderate 20–30 minute cool-weather walks; avoid heat and midday exertion.',
    nutrition: 'Easy-to-digest protein, prebiotics, and slow-feeder bowls to reduce gas.',
    careNote: 'Wipe facial skin folds daily and keep dry to prevent skin irritation.',
  },
  {
    aliases: ['rottweiler', 'rottie'],
    title: 'Rottweiler',
    temperament: 'Loyal, confident guardian, calm when well-socialized and consistently trained.',
    size: 'Large (35–60 kg)',
    lifespan: '9–10 years',
    exercise: '60 minutes daily of brisk walks, tug/fetch, and structured obedience.',
    nutrition: 'Large-breed formula supporting lean muscle and hip/joint health.',
    careNote: 'Early positive socialization and consistent leadership are essential.',
  },
  {
    aliases: ['boxer'],
    title: 'Boxer',
    temperament: 'Playful, energetic, goofy, and fiercely loyal to family.',
    size: 'Medium-Large (25–32 kg)',
    lifespan: '10–12 years',
    exercise: '60 minutes daily of vigorous play and training.',
    nutrition: 'High-quality animal protein, raised or slow-feeder bowls, and cardiac-supportive taurine/L-carnitine.',
    careNote: 'Sensitive to extreme heat/cold because of short muzzle and sleek coat.',
  },
  {
    aliases: ['dachshund', 'wiener'],
    title: 'Dachshund',
    temperament: 'Clever, spirited, affectionate, and alert.',
    size: 'Small (7–14 kg)',
    lifespan: '12–16 years',
    exercise: '30–45 minutes of gentle daily walks; avoid jumping off high furniture.',
    nutrition: 'Weight management is critical to protect their long spine (IVDD prevention).',
    careNote: 'Use pet ramps for beds/sofas and support chest + hindquarters when lifting.',
  },
  {
    aliases: ['yorkshire terrier', 'yorkie'],
    title: 'Yorkshire Terrier',
    temperament: 'Affectionate, feisty, brave, and devoted lap companion.',
    size: 'Toy (2–3.5 kg)',
    lifespan: '11–15 years',
    exercise: '20–30 minutes of indoor play and short walks.',
    nutrition: 'Small-breed kibble in 2–3 small meals; daily dental brushing is key.',
    careNote: 'Brush silky coat gently and monitor teeth/gums closely.',
  },
  {
    aliases: ['siamese', 'persian', 'maine coon', 'bengal', 'british shorthair', 'cat', 'kitten'],
    title: 'Cat Care',
    temperament: 'Curious, clean, territorial, and comforted by predictable routines.',
    size: '3–9 kg (breed dependent)',
    lifespan: '12–18 years',
    exercise: 'Two 10–15 minute interactive wand-toy play sessions daily before meals.',
    nutrition: 'Obligate carnivores — high animal-protein wet + dry food with constant fresh water (fountains help).',
    careNote: 'Keep 1 litter box per cat + 1 extra, cleaned daily; never give lilies, onions, garlic, or human painkillers.',
  },
];

function buildSmartPetResponse(userText: string, pet?: PetContext, hasImage = false): { reply: string; suggestVetMap: boolean } {
  const q = userText.toLowerCase();
  const petName = pet?.name || 'your pet';

  // 1. Urgent / Toxic check first
  const urgentWords = ['bleed', 'blood', 'seizure', 'collapse', 'breathe', 'breathing', 'chok', 'poison', 'toxic', 'bloat', 'unconscious', 'chocolate', 'xylitol', 'grape', 'raisin', 'lily', 'antifreeze'];
  if (urgentWords.some((w) => q.includes(w))) {
    return {
      reply: `⚠️ **Urgent Safety Guidance for ${petName}:**\nYour message mentions a potentially serious symptom or toxin.\n• Contact an emergency veterinary hospital immediately (click **Open Vet & Maps** below to locate the nearest open clinic).\n• Keep ${petName} calm and warm, and **do not** give human medications or induce vomiting unless directed by a veterinarian.\n• Note the exact time symptoms started or what was ingested.`,
      suggestVetMap: true,
    };
  }

  // 2. Ingredient / Toxic Food check
  const foodWatch = ['onion', 'garlic', 'chocolate', 'xylitol', 'grape', 'raisin', 'macadamia', 'avocado', 'alcohol', 'caffeine'];
  const foundToxins = foodWatch.filter((w) => q.includes(w));
  if (foundToxins.length > 0 || q.includes('ingredient')) {
    const goodOnes = ['salmon', 'chicken', 'turkey', 'lamb', 'beef', 'oats', 'brown rice', 'sweet potato', 'blueberry', 'pumpkin', 'fish oil'].filter((w) => q.includes(w));
    return {
      reply: `🔍 **Ingredient Safety Review for ${petName}:**\n${foundToxins.length ? `• ⚠️ **Avoid / Flagged:** **${foundToxins.join(', ')}** can be toxic or irritating to pets — do not feed products containing them.` : '• ✅ No common toxic ingredients detected in your list.'}\n${goodOnes.length ? `• 🥗 **Beneficial Whole Ingredients:** ${goodOnes.join(', ')}.` : ''}\n• **Tip:** Look for a named whole animal protein (e.g., salmon, chicken) as the #1 ingredient and transition new foods over 7 days.`,
      suggestVetMap: foundToxins.length > 0,
    };
  }

  // 3. Breed-specific question (either mentioned in message or active pet's breed)
  const matchedBreed = BREED_GUIDES.find((b) => b.aliases.some((alias) => q.includes(alias)));
  if (matchedBreed) {
    return {
      reply: `🐾 **${matchedBreed.title} Care Guide:**\n• **Temperament:** ${matchedBreed.temperament}\n• **Size & Lifespan:** ${matchedBreed.size} · ${matchedBreed.lifespan}\n• **Exercise:** ${matchedBreed.exercise}\n• **Nutrition:** ${matchedBreed.nutrition}\n• **Key Care Tip:** ${matchedBreed.careNote}`,
      suggestVetMap: false,
    };
  }

  // 4. Image attachment analysis guidance
  if (hasImage) {
    return {
      reply: `📷 **Visual Check Notes for ${petName}:**\nI received your photo! Here is what to inspect closely:\n• **Skin / Coat:** Check for redness, swelling, circular hair loss, scabs, or fleas.\n• **Eyes / Ears:** Watch for cloudy corneas, squinting, foul odor, or dark ear debris.\n• **Food Labels:** Verify whole animal protein first and confirm no onion, garlic, grapes, or xylitol.\n• If you notice pain, spreading redness, or discharge, book a local vet exam using **Vet & Maps**.`,
      suggestVetMap: true,
    };
  }

  // 5. Health symptoms
  if (['sick', 'vomit', 'diarrhea', 'sneez', 'cough', 'limp', 'fever', 'itch', 'scratch', 'ear', 'eye', 'letharg', 'not eating', 'vet', 'vaccine'].some((w) => q.includes(w))) {
    return {
      reply: `🩺 **Health & Symptom Guidance for ${petName}:**\n• **Monitor 24h:** Track water intake, appetite, gum color (should be moist pink), and energy.\n• **Supportive Care:** Offer fresh water and rest; for mild tummy upset, ask a vet before fasting or starting bland boiled chicken + plain rice.\n• **When to see a Vet:** If symptoms last over 24–48 hours, repeat frequently, or come with fever/pain/lethargy, locate a nearby clinic on **Vet & Maps**.`,
      suggestVetMap: true,
    };
  }

  // 6. Diet / Nutrition / Exercise
  if (['food', 'eat', 'diet', 'kibble', 'feed', 'exercise', 'walk', 'weight', 'meal', 'routine'].some((w) => q.includes(w))) {
    const breedTip = pet?.breed ? ` tailored for a **${pet.breed}**` : '';
    return {
      reply: `🥗 **Daily Diet & Exercise Plan for ${petName}${breedTip}:**\n• **Feeding:** Split daily portions into **2 measured meals** (morning & evening) based on target weight (${pet?.weight || 'current'} kg) and keep fresh water available 24/7.\n• **Treats:** Keep treats under **10%** of daily calories.\n• **Exercise:** Aim for **45–60 minutes** of daily activity (walks + sniff exploration + interactive play) adjusted for age (${pet?.age || 'adult'} yrs).`,
      suggestVetMap: false,
    };
  }

  // 7. Training & Behaviour
  if (['train', 'leash', 'pull', 'bark', 'bite', 'chew', 'anxious', 'anxiety', 'potty', 'obedience', 'behavior', 'behaviour', 'mood'].some((w) => q.includes(w))) {
    return {
      reply: `🐕 **Training & Behaviour Tips for ${petName}:**\n• **Positive Reinforcement:** Reward desired behavior within 1–2 seconds using small high-value treats and praise.\n• **Leash Pulling:** Stop walking whenever tension hits the leash; reward and resume only when slack returns.\n• **Mental Enrichment:** 15 minutes of puzzle feeders or scent games tires a dog out as much as a long walk.\n• **Consistency:** Short 5–10 minute daily sessions work far better than long drills.`,
      suggestVetMap: false,
    };
  }

  // 8. Grooming
  if (['groom', 'bath', 'shed', 'brush', 'nail', 'coat', 'fur'].some((w) => q.includes(w))) {
    return {
      reply: `✨ **Grooming Checklist for ${petName}:**\n• **Brushing:** 2–4x weekly (daily during seasonal shedding) to remove loose undercoat and distribute natural oils.\n• **Bathing:** Every 4–8 weeks with gentle, pH-balanced pet shampoo.\n• **Nails & Ears:** Trim nails every 2–4 weeks and dry ears gently after baths or swimming.`,
      suggestVetMap: false,
    };
  }

  // 9. General fallback with active pet context
  const activeBreed = BREED_GUIDES.find((b) => pet?.breed && b.aliases.some((a) => pet.breed!.toLowerCase().includes(a)));
  return {
    reply: `🐾 **PetAtlas Assistant (${petName}${pet?.breed ? ` · ${pet.breed}` : ''}):**\n${activeBreed ? `• **${activeBreed.title} Snapshot:** ${activeBreed.temperament}\n• **Daily Routine:** ${activeBreed.exercise}\n` : ''}Ask me anything specific about:\n• **Breeds** (e.g., German Shepherd, Golden Retriever, Beagle, Poodle, Cats)\n• **Diet & Ingredient Safety** (e.g., meal portions or checking treat labels)\n• **Health Symptoms & Vaccines** (with direct **Vet & Maps** clinic lookup)\n• **Training & Grooming** (leash manners, shedding, enrichment)`,
    suggestVetMap: false,
  };
}

export const getChatStatus = (_req: Request, res: Response): void => {
  const apiKey = getEnvApiKey();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  res.json({
    configured: Boolean(apiKey),
    model,
    provider: apiKey ? 'Google Gemini' : 'PetAtlas Smart Engine',
  });
};

export const sendChatMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const messages: IncomingMessage[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const petContext: PetContext | undefined = req.body?.petContext;
    const latestUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    const latestText = String(latestUserMsg?.text || '').trim();
    const hasImage = Boolean(latestUserMsg?.imageDataUrl);

    if (!latestText && !hasImage) {
      res.status(400).json({ message: 'Please enter a message or attach an image.' });
      return;
    }

    const apiKey = getEnvApiKey();
    const primaryModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (!apiKey) {
      const smart = buildSmartPetResponse(latestText, petContext, hasImage);
      res.json({
        reply: smart.reply,
        live: false,
        provider: 'petatlas-smart-engine',
        model: 'PetAtlas Smart Engine',
        suggestVetMap: smart.suggestVetMap,
      });
      return;
    }

    const contents = messages
      .slice(-14)
      .map((m) => {
        const parts: any[] = [];
        if (m.text && String(m.text).trim()) {
          parts.push({ text: String(m.text).trim() });
        }
        const img = parseDataUrl(m.imageDataUrl);
        if (img) {
          parts.push({ inlineData: { mimeType: img.mimeType, data: img.data } });
        }
        if (parts.length === 0) return null;
        return {
          role: m.role === 'model' ? 'model' : 'user',
          parts,
        };
      })
      .filter(Boolean);

    const payload = {
      systemInstruction: {
        parts: [{ text: buildSystemInstruction(petContext) }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    };

    const candidateModels = Array.from(new Set([primaryModel, 'gemini-2.5-flash', 'gemini-2.0-flash']));
    let replyText = '';
    let usedModel = primaryModel;
    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const gemRes = await axios.post(url, payload, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 25000,
        });
        const candidates = gemRes.data?.candidates || [];
        const parts = candidates[0]?.content?.parts || [];
        replyText = parts.map((p: any) => p.text || '').join('').trim();
        usedModel = model;
        if (replyText) break;
      } catch (err: any) {
        lastError = err;
        const status = err?.response?.status;
        if (status === 400 || status === 401 || status === 403) {
          break;
        }
      }
    }

    if (!replyText) {
      const smart = buildSmartPetResponse(latestText, petContext, hasImage);
      const apiErrMsg = lastError?.response?.data?.error?.message || lastError?.message || '';
      console.warn('Gemini fallback engaged:', apiErrMsg);
      res.json({
        reply: smart.reply,
        live: false,
        provider: 'petatlas-smart-engine',
        model: 'PetAtlas Smart Engine',
        suggestVetMap: smart.suggestVetMap,
      });
      return;
    }

    const suggestVetMap = /\b(emergency|vet|veterinar|hospital|clinic|poison|toxic)\b/i.test(replyText);

    res.json({
      reply: replyText,
      live: true,
      provider: 'google-gemini',
      model: usedModel,
      suggestVetMap,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to process chat request' });
  }
};
