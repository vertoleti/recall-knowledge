// Only revise published questions when both original sides still match.
const previousWording = {
 "classical-philosophy-001": [
  "What is an archē?",
  "A fundamental or originating principle of reality."
 ],
 "classical-philosophy-002": [
  "What did Thales identify as the fundamental principle?",
  "Water, according to Aristotle's account."
 ],
 "classical-philosophy-003": [
  "What was Anaximander's apeiron?",
  "The indefinite or boundless origin of things."
 ],
 "classical-philosophy-004": [
  "What characterizes Heraclitus's conception of reality?",
  "Change and the tension or unity of opposites within an intelligible order."
 ],
 "classical-philosophy-005": [
  "Why does Parmenides challenge ordinary experience?",
  "He argues that genuine being cannot arise from non-being or perish into it."
 ],
 "classical-philosophy-006": [
  "What do Zeno of Elea's paradoxes challenge?",
  "Ordinary assumptions about motion and plurality."
 ],
 "classical-philosophy-007": [
  "What are Empedocles's four roots?",
  "Earth, water, air and fire."
 ],
 "classical-philosophy-008": [
  "What are the fundamental constituents of Democritean atomism?",
  "Atoms and void."
 ],
 "classical-philosophy-009": [
  "Why is the historical Socrates difficult to reconstruct?",
  "He left no known philosophical writings; surviving accounts differ."
 ],
 "classical-philosophy-011": [
  "What is aporia?",
  "Puzzlement or an impasse in inquiry."
 ],
 "classical-philosophy-012": [
  "On what charges was Socrates condemned in 399 BCE?",
  "Impiety and corrupting the youth."
 ],
 "classical-philosophy-014": [
  "What is the central ethical question of Plato's Republic?",
  "What justice is and why one should live justly."
 ],
 "classical-philosophy-015": [
  "What does Plato's cave allegory depict?",
  "The ascent from appearances toward understanding reality and the difficulty of educating others."
 ],
 "classical-philosophy-016": [
  "What are the three parts of the soul in the Republic?",
  "Reason, spirit and appetite."
 ],
 "classical-philosophy-017": [
  "What does the Ring of Gyges test?",
  "Whether people would remain just if wrongdoing could go unpunished."
 ],
 "classical-philosophy-018": [
  "Why should philosophers rule according to Plato?",
  "Their knowledge of the good equips them to govern wisely."
 ],
 "classical-philosophy-019": [
  "What are Aristotle's four causes?",
  "Material, formal, efficient and final."
 ],
 "classical-philosophy-020": [
  "What is a final cause?",
  "The purpose or end for which something occurs or exists."
 ],
 "classical-philosophy-024": [
  "What is phronēsis?",
  "Practical wisdom."
 ],
 "classical-philosophy-025": [
  "What distinguishes correct from deviant constitutions in Aristotle's Politics?",
  "Correct regimes pursue the common advantage; deviant ones serve the rulers' private advantage."
 ],
 "classical-philosophy-027": [
  "What is ataraxia?",
  "Freedom from mental disturbance."
 ],
 "classical-philosophy-028": [
  "Why does Epicurus argue that death should not be feared?",
  "Death ends sensation; it is not something the dead experience."
 ],
 "classical-philosophy-029": [
  "How does Epicurus classify desires?",
  "Natural and necessary, natural but unnecessary, and empty desires."
 ],
 "classical-philosophy-032": [
  "What are the three branches of Stoic philosophy?",
  "Logic, physics and ethics."
 ],
 "classical-philosophy-034": [
  "What are preferred indifferents?",
  "Things such as health that normally merit selection without constituting moral goodness."
 ],
 "classical-philosophy-035": [
  "What distinction opens Epictetus's Enchiridion?",
  "What depends on us, such as judgments, versus what does not."
 ],
 "classical-philosophy-037": [
  "Who wrote the Meditations?",
  "Marcus Aurelius."
 ],
 "classical-philosophy-039": [
  "What is epochē?",
  "Suspension of judgment."
 ],
 "classical-philosophy-040": [
  "Why is Pyrrhonism not the doctrine that nothing can be known?",
  "That doctrine would itself assert a disputed conclusion; the Pyrrhonist continues inquiry."
 ],
 "classical-philosophy-042": [
  "How do Stoicism and Epicureanism differ on the ultimate good?",
  "Stoicism identifies virtue as the good; Epicureanism identifies pleasure."
 ],
 "classical-philosophy-043": [
  "How does Aristotle differ from the Stoics on external goods?",
  "Aristotle recognizes their contribution to flourishing; Stoics deny that they are moral goods."
 ],
 "classical-philosophy-044": [
  "What is the central ethical ideal of ancient Cynicism?",
  "Virtue and self-sufficiency through freedom from unnecessary desires and conventions."
 ],
 "classical-philosophy-045": [
  "Who is the best-known ancient Cynic?",
  "Diogenes of Sinope."
 ],
 "syria-history-004": [
  "How did the mandate limit Syria’s ability to conduct diplomacy?",
  "France controlled Syria’s foreign relations."
 ],
 "syria-history-006": [
  "Which came first in Syria, US recognition of independence or the departure of French troops?",
  "US recognition came first, in 1944. French troops left in 1946."
 ],
 "syria-history-009": [
  "What was the official name of the state Syria joined in 1958?",
  "The United Arab Republic (UAR)."
 ],
 "syria-history-010": [
  "Why was Syria’s secession in 1961 a setback for pan-Arabism?",
  "It broke up the most prominent attempt to unite Arab countries in a single state."
 ],
 "syria-history-017": [
  "How did Hafez al-Assad change the private sector’s role after 1970?",
  "He gave private businesses more room to operate while the state retained economic control."
 ],
 "syria-history-018": [
  "What did the 1973 war change about Israeli control of most of the Golan Heights?",
  "Israel retained control of most of the territory."
 ],
 "syria-history-019": [
  "What immediate outcome did Damascus seek to prevent when it intervened in Lebanon in 1976?",
  "The defeat of its Maronite Christian allies."
 ],
 "syria-history-021": [
  "How did the Syrian government end the February 1982 uprising in Hama?",
  "The army besieged and shelled the city, killing thousands, including many civilians."
 ],
 "syria-history-024": [
  "What happened to schoolchildren in Daraa that helped trigger protests in March 2011?",
  "Security forces detained and tortured them over anti-government graffiti."
 ],
 "syria-history-025": [
  "How did the government response to the first Daraa protests fuel further demonstrations?",
  "Security forces killed protesters, and funerals became occasions for renewed protest."
 ],
 "syria-history-029": [
  "What regional link did Iran risk losing if its Syrian ally fell?",
  "A route through Syria to supply Hezbollah in Lebanon."
 ],
 "syria-history-031": [
  "Why did the US-led coalition begin air operations in Syria in 2014?",
  "To fight ISIS, which controlled territory on both sides of the Iraqi–Syrian border."
 ],
 "syria-history-032": [
  "How did Russia’s role in Syria change in September 2015?",
  "It began a direct air campaign in support of Assad’s government."
 ],
 "syria-history-035": [
  "Which major city did Assad’s forces regain in full in December 2016, depriving rebels of a key urban stronghold?",
  "Aleppo."
 ],
 "syria-history-036": [
  "What changed for ISIS when it lost Baghouz in March 2019?",
  "It lost its last territorial enclave in Syria but continued operating as an insurgency."
 ],
 "syria-history-037": [
  "What diplomatic reversal did the Arab League make in May 2023 concerning Syria?",
  "It readmitted Syria after nearly twelve years of suspension."
 ],
 "syria-history-039": [
  "Why was Hezbollah less able to rescue Assad in late 2024 than earlier in the war?",
  "Its war with Israel had severely weakened its forces and leadership."
 ],
 "syria-history-040": [
  "When did opposition forces enter Damascus and end Assad family rule?",
  "8 December 2024."
 ]
}

const cardPrompt = 'Create atomic flashcards using only the supplied material. Each front must be a single, explicit question ending in a question mark. Include the subject, place, time period and viewpoint whenever needed. A reader must understand it in isolation with the deck title, tags, other cards and source hidden. Split lists, causes, consequences and multi-part questions into separate cards. Make each back one short, independently gradable answer. Put examples and nuance in context, never required information. Include a source and page when available. Do not invent citations or facts. Remove duplicates and check every question in random order. Return only a JSON array of objects with id, deck, topic, front, back, context, tags (array), source, sourceTitle and asOf (ISO date if time-sensitive).'
function issue(c){
 const f=c.front.trim(),b=c.back.trim()
 const blanks=f.match(/\{\{.*?\}\}/g)||[]
 if(blanks.length>1)return 'Use a single blank per card.'
 if(!blanks.length&&/^(?:why|how|what|when|where|who) (?:happened|changed|came next|followed|won|lost|was responsible|was the (?:result|date|outcome|cause))\?$/i.test(f))return 'Include a named subject and relevant time or place.'
 if(!blanks.length&&(!/[?？]$/u.test(f)||f.length<8))return 'Write one complete question ending in a question mark.'
 if((f.match(/[?？]/gu)||[]).length>1||/\b(?:and|or|og|und)\s+(?:why|when|how|who|where|what|which|hvorfor|hva|hvordan|warum|wie|wann)\b/i.test(f))
  return 'Split this into separately graded questions.'
 if(/\b(?:previous card|above text|last answer|this (?:event|country|decision|war|person|policy)|the former|the latter)\b/i.test(f)||
   /^(?:why|how|what|where|when|who|which)\s+(?:(?:did|do|does|is|are|was|were|will|would|can|could|had|has|have)\s+)?(?:he|she|it|they|this|that|these|those)\b/i.test(f))
  return 'Name the person, event or subject in the question itself.'
 if(/^(?:what|which|who) (?:are|were) (?:the )?(?:main |key )?(?:causes|effects|reasons|consequences|outcomes|differences|advantages|disadvantages|factors)\b/i.test(f)||
   /^(?:list|name|give|identify) (?:the |all |two |three |four |five |\d+ )/i.test(f)&&/\b(?:two|three|four|five|\d+|all)\b/i.test(f)||
   /^(?:what|which|who) (?:are|were) (?:the )?(?:two|three|four|five|\d+)\b/i.test(f)||
   /(?:^|\n)\s*(?:[-•]|\d+[.)])\s/.test(b)||/;|[.!?]\s+\p{Lu}/u.test(b)||b.split(/\s+/).length>35)
  return 'Keep one brief answer. Move explanations to Context and split independent facts.'
 return ''
}
function reviseStarter(cs){
 const changed=new Set()
 for(const c of cs){
  const old=previousWording[c.id],local=db.cards[c.id]
  if(!old||!local||local.front!==old[0]||local.back!==old[1])continue
  local.front=c.front
  local.back=c.back
  if(local.context===undefined)local.context=c.context
  changed.add(c.id)
 }
 return changed.size
}
