import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { memoryStore } from '../data/inMemoryStore';

const router = express.Router();

// Community posts
router.get('/posts', (_req: Request, res: Response) => {
  res.json(memoryStore.posts);
});

router.post('/posts', (req: Request, res: Response) => {
  const { author = 'Yash', pet = 'Buddy', content, image = '' } = req.body || {};
  if (!content || !String(content).trim()) {
    res.status(400).json({ message: 'Post content is required' });
    return;
  }
  const newPost = {
    id: Date.now(),
    author: String(author),
    pet: String(pet),
    avatar: String(author).charAt(0).toUpperCase(),
    time: 'Just now',
    content: String(content).trim(),
    image: String(image || ''),
    likes: 1,
    liked: true,
    comments: [] as string[],
  };
  memoryStore.posts.unshift(newPost);
  res.status(201).json(newPost);
});

router.post('/posts/:id/like', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const post = memoryStore.posts.find((p) => p.id === id);
  if (!post) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  res.json(post);
});

router.post('/posts/:id/comment', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { comment } = req.body || {};
  const post = memoryStore.posts.find((p) => p.id === id);
  if (!post) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }
  if (!comment || !String(comment).trim()) {
    res.status(400).json({ message: 'Comment text is required' });
    return;
  }
  post.comments.push(String(comment).trim());
  res.json(post);
});

router.delete('/posts/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const idx = memoryStore.posts.findIndex((p) => p.id === id);
  if (idx === -1) {
    res.status(404).json({ message: 'Post not found' });
    return;
  }
  memoryStore.posts.splice(idx, 1);
  res.json({ message: 'Post deleted', id });
});

// Appointments
router.get('/appointments', (_req: Request, res: Response) => {
  res.json(memoryStore.appointments);
});

router.post('/appointments', (req: Request, res: Response) => {
  const { providerName, address, phone, petName, date, reason } = req.body || {};
  if (!providerName || !petName || !date) {
    res.status(400).json({ message: 'Provider, pet name, and date are required' });
    return;
  }
  const appt = {
    id: `appt-${Date.now()}`,
    providerName: String(providerName),
    address: String(address || ''),
    phone: String(phone || ''),
    petName: String(petName),
    date: String(date),
    reason: String(reason || 'General checkup'),
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };
  memoryStore.appointments.unshift(appt);
  res.status(201).json(appt);
});

router.delete('/appointments/:id', (req: Request, res: Response) => {
  const idx = memoryStore.appointments.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ message: 'Appointment not found' });
    return;
  }
  memoryStore.appointments.splice(idx, 1);
  res.json({ message: 'Appointment cancelled', id: req.params.id });
});

// Adoption Inquiries
router.get('/adoptions', (_req: Request, res: Response) => {
  res.json(memoryStore.adoptions);
});

router.post('/adoptions', (req: Request, res: Response) => {
  const { petId, petName, breed, applicantName, message } = req.body || {};
  if (!petName || !message) {
    res.status(400).json({ message: 'Pet name and inquiry message are required' });
    return;
  }
  const inquiry = {
    id: `adopt-${Date.now()}`,
    petId: String(petId || ''),
    petName: String(petName),
    breed: String(breed || ''),
    applicantName: String(applicantName || 'Pet Parent'),
    message: String(message).trim(),
    status: 'Submitted',
    createdAt: new Date().toISOString(),
  };
  memoryStore.adoptions.unshift(inquiry);
  res.status(201).json(inquiry);
});

// Pet Activity & Care Logs
router.get('/activity-logs', (req: Request, res: Response) => {
  const petId = req.query.petId ? String(req.query.petId) : '';
  const list = petId
    ? memoryStore.activityLogs.filter((l) => !l.petId || l.petId === petId)
    : memoryStore.activityLogs;
  res.json(list);
});

router.post('/activity-logs', (req: Request, res: Response) => {
  const { petId, title, type = 'Activity' } = req.body || {};
  if (!title || !String(title).trim()) {
    res.status(400).json({ message: 'Log title is required' });
    return;
  }
  const entry = {
    id: `log-${Date.now()}`,
    petId: String(petId || ''),
    date: 'Just now',
    title: String(title).trim(),
    type: String(type),
  };
  memoryStore.activityLogs.unshift(entry);
  res.status(201).json(entry);
});

// AI Care Smart Triage Analyzer
router.post('/ai/analyze', (req: Request, res: Response) => {
  const { type = 'health', petName = 'your pet', symptoms = '', duration = '', area = '', mood = '', ingredients = '' } = req.body || {};

  if (type === 'health') {
    const text = `${symptoms} ${duration}`.toLowerCase();
    const urgentKeywords = ['bleed', 'blood', 'seizure', 'collapse', 'breathe', 'breathing', 'chok', 'poison', 'toxic', 'bloat', 'unconscious', 'vomit blood'];
    const moderateKeywords = ['vomit', 'diarrhea', 'limp', 'fever', 'ear', 'scratch', 'cough', 'letharg', 'not eating', 'more than a week'];

    const isUrgent = urgentKeywords.some((k) => text.includes(k));
    const isModerate = !isUrgent && (moderateKeywords.some((k) => text.includes(k)) || text.includes('1-3 days'));

    const severity = isUrgent ? 'urgent' : isModerate ? 'moderate' : 'low';
    const headline = isUrgent
      ? 'Prompt Veterinary Attention Recommended'
      : isModerate
      ? 'Monitor Closely & Schedule a Vet Visit'
      : 'Mild Symptoms — Supportive Home Monitoring';

    const tips = isUrgent
      ? [
          'Contact an emergency veterinary hospital immediately using our Vet & Maps tab.',
          'Keep your pet calm, warm, and avoid giving human medications.',
          'Bring a note of symptom onset time and any suspected exposures.',
        ]
      : isModerate
      ? [
          'Ensure fresh water is continuously available to prevent dehydration.',
          'Offer bland, easily digestible meals and limit strenuous exercise.',
          'Book a same-day or next-day veterinary checkup if symptoms persist past 24–48 hours.',
        ]
      : [
          'Track appetite, water intake, and energy levels over the next 24 hours.',
          'Maintain calm rest and check paws, ears, and coat for any localized irritation.',
          'Schedule a routine vet check if new symptoms appear.',
        ];

    res.json({
      type,
      severity,
      headline,
      summary: `Triage review for ${petName}: "${symptoms || 'General wellness check'}" (${duration || 'recent'}).`,
      tips,
      recommendVet: isUrgent || isModerate,
      vetCategory: 'veterinary',
    });
    return;
  }

  if (type === 'visual') {
    const targetArea = String(area || 'Coat & Skin');
    const tipMap: Record<string, string[]> = {
      'Coat & Skin': [
        'Inspect parting fur for redness, hot spots, dandruff, or fleas.',
        'Avoid fragranced shampoos; use vet-approved oatmeal or hypoallergenic washes.',
        'Consult a vet if circular hair loss, oozing, or persistent licking occurs.',
      ],
      Eyes: [
        'Check for squinting, cloudy corneas, or yellow/green discharge.',
        'Gently wipe tear-staining around corners with sterile saline and soft gauze.',
        'Eye issues escalate quickly — seek a vet promptly if redness or pawing persists.',
      ],
      Ears: [
        'Check for dark coffee-ground debris, foul odor, or frequent head shaking.',
        'Dry ears thoroughly after baths or swimming without inserting cotton swabs.',
        'Book an otoscopic ear exam if your pet cries when the ear base is touched.',
      ],
      Paws: [
        'Check between paw pads for thorns, burrs, cracked pads, or swelling.',
        'Rinse paws after walks on salted, hot, or chemically treated pavement.',
        'Use a protective paw balm and prevent excessive licking.',
      ],
    };
    res.json({
      type,
      severity: 'low',
      headline: `Visual Inspection Guide: ${targetArea}`,
      summary: `Uploaded visual check prepared for ${petName}'s ${targetArea.toLowerCase()}.`,
      tips: tipMap[targetArea] || tipMap['Coat & Skin'],
      recommendVet: true,
      vetCategory: 'veterinary',
    });
    return;
  }

  if (type === 'behaviour') {
    const m = String(mood || 'Happy & playful');
    const isAnxious = m.toLowerCase().includes('anxious') || m.toLowerCase().includes('quiet');
    res.json({
      type,
      severity: isAnxious ? 'moderate' : 'low',
      headline: `Behavioural Profile: ${m}`,
      summary: isAnxious
        ? `${petName} may be experiencing stress, boredom, or mild physical discomfort.`
        : `${petName} is showing positive engagement and balanced emotional regulation.`,
      tips: isAnxious
        ? [
            'Provide a quiet safe zone away from loud household triggers.',
            'Introduce 15-minute sniff walks or puzzle feeders to lower cortisol.',
            'If sudden lethargy or hiding lasts >24h, rule out pain with a veterinarian.',
          ]
        : [
            'Reinforce calm greetings and recall with positive reward training.',
            'Keep consistent feeding, play, and sleep schedules.',
            'Log today’s mood in your pet profile to build a longitudinal wellness trend.',
          ],
      recommendVet: isAnxious,
      vetCategory: 'veterinary',
    });
    return;
  }

  // Food scanner
  const rawIng = String(ingredients || '');
  const lower = rawIng.toLowerCase();
  const flagged = ['onion', 'garlic', 'grape', 'raisin', 'chocolate', 'xylitol', 'macadamia', 'bha', 'bht', 'artificial dye'].filter((x) =>
    lower.includes(x)
  );
  const positives = ['salmon', 'chicken', 'turkey', 'lamb', 'beef', 'oats', 'brown rice', 'sweet potato', 'blueberry', 'flaxseed', 'fish oil'].filter((x) =>
    lower.includes(x)
  );

  res.json({
    type: 'food',
    severity: flagged.length ? 'urgent' : 'low',
    headline: flagged.length ? 'Caution: Potential Irritants / Toxic Ingredients Detected' : 'Balanced Ingredient Profile',
    summary: flagged.length
      ? `Flagged terms: ${flagged.join(', ')}. Verify with a veterinarian before feeding.`
      : positives.length
      ? `Beneficial whole ingredients detected: ${positives.join(', ')}.`
      : `Analyzed "${rawIng}". Prioritize named animal proteins as the #1 ingredient.`,
    tips: flagged.length
      ? [
          `Avoid feeding items containing ${flagged.join(', ')} to dogs/cats.`,
          'Switch to limited-ingredient, AAFCO-compliant complete diets.',
          'Explore Vet-Approved Food Stores or Pharmacies on the Vet & Maps tab.',
        ]
      : [
          'Check feeding guidelines against your pet’s current weight & activity level.',
          'Transition new foods gradually over 7 days (25% -> 50% -> 75% -> 100%).',
          'Ensure fresh water accompanies dry kibble meals.',
        ],
    recommendVet: flagged.length > 0,
    vetCategory: 'pet_store',
  });
});

// Logo & Site Settings
router.get('/settings', (_req: Request, res: Response) => {
  const publicDir = path.resolve(__dirname, '../../../frontend/public');
  const customFiles = ['custom_logo.png', 'custom_logo.jpg', 'custom_logo.webp', 'custom_logo.svg'];
  let logoUrl = '/public/petatlas_logo.svg';
  for (const file of customFiles) {
    if (fs.existsSync(path.join(publicDir, file))) {
      logoUrl = `/public/${file}`;
      break;
    }
  }
  res.json({ logoUrl });
});

router.delete('/settings/logo', (_req: Request, res: Response) => {
  const publicDir = path.resolve(__dirname, '../../../frontend/public');
  for (const oldExt of ['png', 'jpg', 'webp', 'svg']) {
    const oldPath = path.join(publicDir, `custom_logo.${oldExt}`);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }
  res.json({ message: 'Restored default PetAtlas logo', logoUrl: `/public/petatlas_logo.svg?v=${Date.now()}` });
});

router.post('/settings/logo', (req: Request, res: Response) => {
  const { dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    res.status(400).json({ message: 'Valid image data URL is required' });
    return;
  }

  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/);
  if (!match) {
    res.status(400).json({ message: 'Unsupported image format. Use PNG, JPG, WEBP, or SVG.' });
    return;
  }

  const extMap: Record<string, string> = {
    png: 'png',
    jpeg: 'jpg',
    jpg: 'jpg',
    webp: 'webp',
    'svg+xml': 'svg',
  };
  const ext = extMap[match[1]] || 'png';
  const buffer = Buffer.from(match[2], 'base64');
  const publicDir = path.resolve(__dirname, '../../../frontend/public');

  // Remove older custom_logo.* variants so the newest one is picked cleanly
  for (const oldExt of ['png', 'jpg', 'webp', 'svg']) {
    const oldPath = path.join(publicDir, `custom_logo.${oldExt}`);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  const outFile = `custom_logo.${ext}`;
  fs.writeFileSync(path.join(publicDir, outFile), buffer);
  const logoUrl = `/public/${outFile}?v=${Date.now()}`;
  res.json({ message: 'Logo updated!', logoUrl });
});

export default router;
