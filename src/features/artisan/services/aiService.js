import { isSupabaseConfigured, supabase } from '../../../lib/supabase.js';

const clean = (value) => String(value || '').trim();
const splitList = (value) => clean(value).split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);

function localDescription(input) {
  const name = clean(input.productName) || 'Handcrafted piece';
  const category = clean(input.category) || 'handcrafted item';
  const material = clean(input.material);
  const technique = clean(input.craftTechnique);
  const colour = clean(input.colour || input.color);
  const origin = clean(input.origin);
  const features = splitList(input.uniqueFeatures);
  const facts = [
    material && `made with ${material}`,
    technique && `shaped using ${technique}`,
    colour && `in ${colour}`,
    origin && `from ${origin}`,
  ].filter(Boolean);
  const factSentence = facts.length ? `${name} is ${facts.join(', ')}.` : `${name} is a ${category.toLowerCase()} piece.`;
  const featureSentence = features.length
    ? `Details include ${features.join(', ')}.`
    : 'Its finish and character reflect the choices described by its maker.';
  const audience = clean(input.targetAudience);
  const toneLead = {
    Warm: 'Bring a considered, handcrafted touch to everyday life.',
    Editorial: 'A thoughtfully made piece for spaces that value material and process.',
    Festive: 'A distinctive choice for celebrations or a considered gift.',
    Minimalist: 'Quiet detail and purposeful making define this piece.',
    Storytelling: 'The materials and technique tell the story of how this piece was made.',
  }[clean(input.tone)] || 'A considered piece for everyday use and display.';
  const shortDescription = `${toneLead} ${factSentence}`;
  const detailedStory = `${factSentence} ${featureSentence}${audience ? ` Made for ${audience}.` : ''} Each listing detail reflects information supplied by the maker; natural variations may be part of the handmade process.`;
  const highlights = [
    material && `Material: ${material}`,
    technique && `Technique: ${technique}`,
    colour && `Colour: ${colour}`,
    origin && `Origin: ${origin}`,
    ...features,
  ].filter(Boolean);
  const materialAndCraft = [material && `Material: ${material}`, technique && `Craft technique: ${technique}`, colour && `Colour: ${colour}`, origin && `Origin: ${origin}`].filter(Boolean).join('. ') + '.';
  return {
    isMock: true,
    providerLabel: 'Local description assistant',
    tone: clean(input.tone) || 'Warm',
    title: name,
    shortDescription,
    detailedStory,
    highlights: highlights.length ? highlights : [`Category: ${category}`],
    materialAndCraft: materialAndCraft || `Category: ${category}.`,
    culturalSignificance: '',
    combinedListingText: `${shortDescription}\n\n${detailedStory}`,
  };
}

/** Uses a configured Supabase Edge Function when available, otherwise generates copy locally. */
export async function generateProductDescription(formInput) {
  const input = { ...formInput };
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.functions.invoke('generate-product-description', { body: input });
      if (error) throw error;
      const result = data?.description || data;
      if (result?.title && result?.shortDescription && result?.detailedStory) {
        return {
          ...localDescription(input),
          ...result,
          highlights: Array.isArray(result.highlights) ? result.highlights : localDescription(input).highlights,
          providerLabel: data?.providerLabel || 'Configured AI service',
          isMock: false,
        };
      }
    } catch (error) {
      console.warn('Description AI endpoint unavailable; using local generator.', error);
    }
  }
  return localDescription(input);
}
