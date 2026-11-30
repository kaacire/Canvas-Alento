import type { CardDocument, CardIcon } from "./card";
import { CARD_MAX_PAGES, CARD_SCHEMA_VERSION } from "./card";
import type { StudyContent, StudyQuestion } from "./study";
import { createContentPage, createIconElement, createTextElement } from "./cardOps";
import type { ThemeKey } from "./themes";

interface Entry {
  id: string;
  topic: string;
  question: string;
  answer: string;
  explanation: string;
  options: [string, string, string, string];
  correctAnswer: number;
}

export interface StudyTemplateSet {
  id: string;
  title: string;
  description: string;
  category: "QUIZ" | "FLASHCARDS";
  theme: ThemeKey;
  icon: CardIcon;
  entries: readonly Entry[];
}

export const STUDY_TEMPLATE_SETS: readonly StudyTemplateSet[] = [
  {
    id: "quiz-astronomia", title: "Quiz do espaço", description: "Planetas, estrelas e vizinhança cósmica.", category: "QUIZ", theme: "MODERN_PASTEL", icon: "moon",
    entries: [
      { id: "sun-star", topic: "Estrelas", question: "O que é o Sol?", answer: "Uma estrela", explanation: "O Sol é a estrela no centro do Sistema Solar.", options: ["Um planeta", "Uma estrela", "Um satélite", "Um cometa"], correctAnswer: 1 },
      { id: "mars-color", topic: "Planetas", question: "Qual planeta é conhecido como planeta vermelho?", answer: "Marte", explanation: "A superfície rica em óxido de ferro dá a Marte sua aparência avermelhada.", options: ["Vênus", "Júpiter", "Marte", "Netuno"], correctAnswer: 2 },
      { id: "earth-moon", topic: "Satélites", question: "Qual é o satélite natural da Terra?", answer: "A Lua", explanation: "A Lua orbita a Terra e é seu satélite natural.", options: ["Europa", "A Lua", "Fobos", "Titã"], correctAnswer: 1 },
      { id: "largest-planet", topic: "Planetas", question: "Qual é o maior planeta do Sistema Solar?", answer: "Júpiter", explanation: "Júpiter é o maior planeta do Sistema Solar.", options: ["Saturno", "Terra", "Júpiter", "Urano"], correctAnswer: 2 },
      { id: "closest-sun", topic: "Planetas", question: "Qual planeta fica mais perto do Sol?", answer: "Mercúrio", explanation: "Mercúrio é o primeiro planeta a partir do Sol.", options: ["Mercúrio", "Vênus", "Terra", "Marte"], correctAnswer: 0 },
      { id: "hottest-planet", topic: "Planetas", question: "Qual é o planeta mais quente do Sistema Solar?", answer: "Vênus", explanation: "A atmosfera densa de Vênus retém muito calor.", options: ["Mercúrio", "Marte", "Júpiter", "Vênus"], correctAnswer: 3 },
    ],
  },
  {
    id: "quiz-animais", title: "Quiz do reino animal", description: "Descubra fatos sobre mamíferos, aves e outros animais.", category: "QUIZ", theme: "ROMANTIC_DIARY", icon: "butterfly",
    entries: [
      { id: "dolphin-class", topic: "Mamíferos", question: "Golfinhos são…", answer: "Mamíferos", explanation: "Golfinhos respiram ar e amamentam seus filhotes.", options: ["Peixes", "Anfíbios", "Mamíferos", "Répteis"], correctAnswer: 2 },
      { id: "octopus-hearts", topic: "Moluscos", question: "Quantos corações tem um polvo?", answer: "Três", explanation: "Polvos têm três corações.", options: ["Um", "Dois", "Três", "Quatro"], correctAnswer: 2 },
      { id: "bee-honey", topic: "Insetos", question: "Qual produto as abelhas fazem a partir do néctar?", answer: "Mel", explanation: "As abelhas transformam néctar em mel para armazenar alimento.", options: ["Leite", "Mel", "Seda", "Cera de árvore"], correctAnswer: 1 },
      { id: "penguin-bird", topic: "Aves", question: "O pinguim é uma…", answer: "Ave", explanation: "Pinguins são aves, embora não voem.", options: ["Ave", "Foca", "Peixe", "Lontra"], correctAnswer: 0 },
      { id: "bat-mammal", topic: "Mamíferos", question: "Morcegos pertencem a qual grupo?", answer: "Mamíferos", explanation: "Morcegos são os únicos mamíferos com voo ativo sustentado.", options: ["Aves", "Mamíferos", "Insetos", "Répteis"], correctAnswer: 1 },
      { id: "giraffe-neck", topic: "Mamíferos", question: "Qual característica mais chama atenção na girafa?", answer: "O pescoço longo", explanation: "O pescoço longo ajuda a girafa a alcançar folhas altas.", options: ["A cauda curta", "O pescoço longo", "As asas", "As brânquias"], correctAnswer: 1 },
    ],
  },
  {
    id: "quiz-geografia", title: "Quiz pelo mundo", description: "Capitais, continentes e lugares marcantes.", category: "QUIZ", theme: "DOODLE", icon: "house",
    entries: [
      { id: "japan-capital", topic: "Capitais", question: "Qual é a capital do Japão?", answer: "Tóquio", explanation: "Tóquio é a capital do Japão.", options: ["Seul", "Pequim", "Tóquio", "Bangkok"], correctAnswer: 2 },
      { id: "portugal-capital", topic: "Capitais", question: "Qual é a capital de Portugal?", answer: "Lisboa", explanation: "Lisboa é a capital portuguesa.", options: ["Porto", "Lisboa", "Coimbra", "Faro"], correctAnswer: 1 },
      { id: "brazil-language", topic: "Brasil", question: "Qual é o idioma oficial do Brasil?", answer: "Português", explanation: "A Constituição brasileira estabelece o português como idioma oficial.", options: ["Espanhol", "Português", "Inglês", "Francês"], correctAnswer: 1 },
      { id: "africa-continent", topic: "Continentes", question: "Em qual continente fica o Egito?", answer: "África", explanation: "O Egito fica no nordeste da África.", options: ["Ásia", "Europa", "África", "Oceania"], correctAnswer: 2 },
      { id: "everest-range", topic: "Montanhas", question: "Em qual cadeia de montanhas fica o Everest?", answer: "Himalaia", explanation: "O Everest faz parte da cordilheira do Himalaia.", options: ["Andes", "Alpes", "Himalaia", "Montanhas Rochosas"], correctAnswer: 2 },
      { id: "argentina-capital", topic: "Capitais", question: "Qual é a capital da Argentina?", answer: "Buenos Aires", explanation: "Buenos Aires é a capital argentina.", options: ["Montevidéu", "Santiago", "Buenos Aires", "Lima"], correctAnswer: 2 },
    ],
  },
  {
    id: "quiz-ciencias", title: "Quiz de ciências", description: "Ideias básicas de química, biologia e física.", category: "QUIZ", theme: "MONOCHROME", icon: "sun",
    entries: [
      { id: "water-formula", topic: "Química", question: "Qual é a fórmula química da água?", answer: "H₂O", explanation: "Cada molécula de água tem dois átomos de hidrogênio e um de oxigênio.", options: ["CO₂", "H₂O", "O₂", "NaCl"], correctAnswer: 1 },
      { id: "photosynthesis", topic: "Biologia", question: "Como se chama o processo em que plantas usam luz para produzir açúcares?", answer: "Fotossíntese", explanation: "Na fotossíntese, plantas usam energia luminosa para produzir açúcares.", options: ["Digestão", "Respiração", "Fotossíntese", "Fermentação"], correctAnswer: 2 },
      { id: "sound-medium", topic: "Física", question: "O som precisa de quê para se propagar?", answer: "Um meio material", explanation: "O som é uma onda mecânica e precisa de matéria para se propagar.", options: ["Um meio material", "Luz solar", "Vácuo perfeito", "Campo magnético"], correctAnswer: 0 },
      { id: "heart-function", topic: "Biologia", question: "Qual é uma função principal do coração?", answer: "Bombear sangue", explanation: "O coração bombeia sangue pelo sistema circulatório.", options: ["Filtrar o ar", "Bombear sangue", "Produzir bile", "Armazenar oxigênio"], correctAnswer: 1 },
      { id: "magnet-poles", topic: "Física", question: "Quais são os dois polos de um ímã?", answer: "Norte e sul", explanation: "Todo ímã tem polos norte e sul.", options: ["Leste e oeste", "Alto e baixo", "Norte e sul", "Quente e frio"], correctAnswer: 2 },
      { id: "boiling-water", topic: "Química", question: "Ao nível do mar, a água pura ferve aproximadamente a que temperatura?", answer: "100 °C", explanation: "A pressão atmosférica influencia a temperatura de ebulição; ao nível do mar, é cerca de 100 °C.", options: ["0 °C", "50 °C", "100 °C", "200 °C"], correctAnswer: 2 },
    ],
  },
  {
    id: "flashcards-espaco", title: "Flashcards do espaço", description: "Revise planetas e objetos do Sistema Solar.", category: "FLASHCARDS", theme: "MODERN_PASTEL", icon: "moon",
    entries: [
      { id: "sun-star", topic: "Estrelas", question: "O que é o Sol?", answer: "Uma estrela no centro do Sistema Solar.", explanation: "A gravidade do Sol mantém os planetas em órbita.", options: ["Um planeta", "Uma estrela", "Um satélite", "Um cometa"], correctAnswer: 1 },
      { id: "mars-color", topic: "Planetas", question: "Qual planeta é conhecido como planeta vermelho?", answer: "Marte.", explanation: "A superfície rica em óxido de ferro dá a Marte sua aparência avermelhada.", options: ["Vênus", "Júpiter", "Marte", "Netuno"], correctAnswer: 2 },
      { id: "earth-moon", topic: "Satélites", question: "Qual é o satélite natural da Terra?", answer: "A Lua.", explanation: "A Lua orbita a Terra e é seu satélite natural.", options: ["Europa", "A Lua", "Fobos", "Titã"], correctAnswer: 1 },
      { id: "largest-planet", topic: "Planetas", question: "Qual é o maior planeta do Sistema Solar?", answer: "Júpiter.", explanation: "Júpiter é o maior planeta do Sistema Solar.", options: ["Saturno", "Terra", "Júpiter", "Urano"], correctAnswer: 2 },
      { id: "closest-sun", topic: "Planetas", question: "Qual planeta fica mais perto do Sol?", answer: "Mercúrio.", explanation: "Mercúrio é o primeiro planeta a partir do Sol.", options: ["Mercúrio", "Vênus", "Terra", "Marte"], correctAnswer: 0 },
      { id: "hottest-planet", topic: "Planetas", question: "Qual é o planeta mais quente do Sistema Solar?", answer: "Vênus.", explanation: "A atmosfera densa de Vênus retém muito calor.", options: ["Mercúrio", "Marte", "Júpiter", "Vênus"], correctAnswer: 3 },
    ],
  },
  {
    id: "flashcards-animais", title: "Flashcards de animais", description: "Aprenda curiosidades sobre diferentes grupos de animais.", category: "FLASHCARDS", theme: "ROMANTIC_DIARY", icon: "butterfly",
    entries: [
      { id: "dolphin-class", topic: "Mamíferos", question: "A que grupo pertencem os golfinhos?", answer: "Mamíferos.", explanation: "Golfinhos respiram ar e amamentam seus filhotes.", options: ["Peixes", "Anfíbios", "Mamíferos", "Répteis"], correctAnswer: 2 },
      { id: "octopus-hearts", topic: "Moluscos", question: "Quantos corações tem um polvo?", answer: "Três.", explanation: "Polvos têm três corações.", options: ["Um", "Dois", "Três", "Quatro"], correctAnswer: 2 },
      { id: "bee-honey", topic: "Insetos", question: "O que as abelhas produzem a partir do néctar?", answer: "Mel.", explanation: "As abelhas transformam néctar em mel para armazenar alimento.", options: ["Leite", "Mel", "Seda", "Cera de árvore"], correctAnswer: 1 },
      { id: "penguin-bird", topic: "Aves", question: "A que grupo pertence o pinguim?", answer: "Às aves.", explanation: "Pinguins são aves, embora não voem.", options: ["Ave", "Foca", "Peixe", "Lontra"], correctAnswer: 0 },
      { id: "bat-mammal", topic: "Mamíferos", question: "A que grupo pertencem os morcegos?", answer: "Mamíferos.", explanation: "Morcegos são os únicos mamíferos com voo ativo sustentado.", options: ["Aves", "Mamíferos", "Insetos", "Répteis"], correctAnswer: 1 },
      { id: "giraffe-neck", topic: "Mamíferos", question: "Que característica ajuda a girafa a alcançar folhas altas?", answer: "O pescoço longo.", explanation: "O pescoço longo permite alcançar folhas em árvores altas.", options: ["A cauda curta", "O pescoço longo", "As asas", "As brânquias"], correctAnswer: 1 },
    ],
  },
  {
    id: "flashcards-geografia", title: "Flashcards de geografia", description: "Capitais e lugares em diferentes partes do mundo.", category: "FLASHCARDS", theme: "DOODLE", icon: "house",
    entries: [
      { id: "japan-capital", topic: "Capitais", question: "Qual é a capital do Japão?", answer: "Tóquio.", explanation: "Tóquio é a capital do Japão.", options: ["Seul", "Pequim", "Tóquio", "Bangkok"], correctAnswer: 2 },
      { id: "portugal-capital", topic: "Capitais", question: "Qual é a capital de Portugal?", answer: "Lisboa.", explanation: "Lisboa é a capital portuguesa.", options: ["Porto", "Lisboa", "Coimbra", "Faro"], correctAnswer: 1 },
      { id: "brazil-language", topic: "Brasil", question: "Qual é o idioma oficial do Brasil?", answer: "Português.", explanation: "O português é o idioma oficial do Brasil.", options: ["Espanhol", "Português", "Inglês", "Francês"], correctAnswer: 1 },
      { id: "africa-continent", topic: "Continentes", question: "Em qual continente fica o Egito?", answer: "África.", explanation: "O Egito fica no nordeste da África.", options: ["Ásia", "Europa", "África", "Oceania"], correctAnswer: 2 },
      { id: "everest-range", topic: "Montanhas", question: "Em qual cadeia de montanhas fica o Everest?", answer: "Himalaia.", explanation: "O Everest faz parte da cordilheira do Himalaia.", options: ["Andes", "Alpes", "Himalaia", "Montanhas Rochosas"], correctAnswer: 2 },
      { id: "argentina-capital", topic: "Capitais", question: "Qual é a capital da Argentina?", answer: "Buenos Aires.", explanation: "Buenos Aires é a capital argentina.", options: ["Montevidéu", "Santiago", "Buenos Aires", "Lima"], correctAnswer: 2 },
    ],
  },
  {
    id: "flashcards-ciencias", title: "Flashcards de ciências", description: "Conceitos essenciais de química, biologia e física.", category: "FLASHCARDS", theme: "MONOCHROME", icon: "sun",
    entries: [
      { id: "water-formula", topic: "Química", question: "Qual é a fórmula química da água?", answer: "H₂O.", explanation: "Cada molécula tem dois átomos de hidrogênio e um de oxigênio.", options: ["CO₂", "H₂O", "O₂", "NaCl"], correctAnswer: 1 },
      { id: "photosynthesis", topic: "Biologia", question: "Como se chama o processo em que plantas usam luz para produzir açúcares?", answer: "Fotossíntese.", explanation: "Na fotossíntese, plantas usam energia luminosa para produzir açúcares.", options: ["Digestão", "Respiração", "Fotossíntese", "Fermentação"], correctAnswer: 2 },
      { id: "sound-medium", topic: "Física", question: "O som precisa de quê para se propagar?", answer: "Um meio material.", explanation: "O som é uma onda mecânica e precisa de matéria para se propagar.", options: ["Um meio material", "Luz solar", "Vácuo perfeito", "Campo magnético"], correctAnswer: 0 },
      { id: "heart-function", topic: "Biologia", question: "Qual é uma função principal do coração?", answer: "Bombear sangue.", explanation: "O coração bombeia sangue pelo sistema circulatório.", options: ["Filtrar o ar", "Bombear sangue", "Produzir bile", "Armazenar oxigênio"], correctAnswer: 1 },
      { id: "magnet-poles", topic: "Física", question: "Quais são os dois polos de um ímã?", answer: "Norte e sul.", explanation: "Todo ímã tem polos norte e sul.", options: ["Leste e oeste", "Alto e baixo", "Norte e sul", "Quente e frio"], correctAnswer: 2 },
      { id: "boiling-water", topic: "Química", question: "Ao nível do mar, a água pura ferve aproximadamente a que temperatura?", answer: "100 °C.", explanation: "A pressão atmosférica influencia a ebulição; ao nível do mar, é cerca de 100 °C.", options: ["0 °C", "50 °C", "100 °C", "200 °C"], correctAnswer: 2 },
    ],
  },
];

export function createStudyTemplateCard(template: StudyTemplateSet): CardDocument {
  const study: StudyContent = {
    title: template.title,
    description: template.description,
    flashcards: template.entries.map((entry) => ({
      id: entry.id, front: entry.question, back: entry.answer, explanation: entry.explanation,
      topic: entry.topic, difficulty: "easy",
    })),
    questions: template.entries.map((entry): StudyQuestion => ({
      id: `q-${entry.id}`, question: entry.question, options: [...entry.options],
      correctAnswer: entry.correctAnswer, explanation: entry.explanation,
      topic: entry.topic, difficulty: "medium", flashcardIds: [entry.id],
    })),
  };
  const doc: CardDocument = {
    schemaVersion: CARD_SCHEMA_VERSION, format: "rect", theme: template.theme,
    title: template.title,
    cover: { enabled: true, title: template.title, subtitle: template.description, doorMode: "same" },
    ending: { type: "sky", title: "Muito bem!" },
    pages: [createContentPage([
      createTextElement({ text: template.title, role: "title", size: 30, y: 80, w: 260 }),
      createIconElement(template.icon, { y: 225, w: 90 }),
      createTextElement({ text: "Aprenda no seu ritmo", role: "body", y: 375, w: 250 }),
    ])],
    study,
  };
  return syncStudyPages(doc);
}

/** Mantém as respostas e perguntas também como páginas visuais do card. */
export function syncStudyPages(doc: CardDocument): CardDocument {
  if (!doc.study) return doc;
  const intro = doc.pages[0] ?? createContentPage([
    createTextElement({ text: doc.study.title, role: "title", size: 30, y: 80, w: 260 }),
    createIconElement("book", { y: 225, w: 90 }),
  ]);
  const pages = doc.study.flashcards.slice(0, CARD_MAX_PAGES - 1).map((flashcard, index) => {
    const related = doc.study!.questions.filter((question) => question.flashcardIds.includes(flashcard.id));
    const elements = [
      createTextElement({ text: `Flashcard ${index + 1} · ${flashcard.topic}`, role: "title", x: 26, y: 24, w: 278, size: 22, align: "left", color: "accent" }),
      createTextElement({ text: flashcard.front, role: "body", x: 26, y: 78, w: 278, size: 19, align: "left", color: "ink" }),
      createTextElement({ text: `Resposta: ${flashcard.back}`, role: "body", x: 26, y: 154, w: 278, size: 16, align: "left", color: "accent" }),
      ...(flashcard.explanation ? [createTextElement({ text: flashcard.explanation, role: "note", x: 26, y: 215, w: 278, size: 13, align: "left", color: "ink" })] : []),
    ];
    let y = flashcard.explanation ? 285 : 245;
    for (const [questionIndex, question] of related.entries()) {
      elements.push(createTextElement({ text: `Quiz ${questionIndex + 1}: ${question.question}`, role: "title", x: 26, y, w: 278, size: 16, align: "left", color: "accent" }));
      y += 43;
      for (const [optionIndex, option] of question.options.entries()) {
        elements.push(createTextElement({ text: `${String.fromCharCode(65 + optionIndex)}) ${option}`, role: "body", x: 30, y, w: 270, size: 12, align: "left", color: "ink" }));
        y += 29;
      }
      elements.push(createTextElement({ text: `Gabarito: ${question.correctAnswer === null ? "pendente" : String.fromCharCode(65 + question.correctAnswer)}`, role: "note", x: 26, y, w: 278, size: 12, align: "left", color: "accent" }));
      y += 24;
      if (question.explanation) elements.push(createTextElement({ text: question.explanation, role: "note", x: 26, y, w: 278, size: 11, align: "left", color: "ink" }));
    }
    return createContentPage(elements);
  });
  return { ...doc, pages: [intro, ...pages] };
}
