import { describe, expect, it } from "vitest";
import { countSuggestions, findInstitutions, findLinkedin, findName, findPhone, findSkills, normalise, parseCv } from "./parse";

// Fictitious person and data; no real CV content.
const CV = `CURRÍCULO VITAE
AMINA JOSÉ MACUÁCUA
Maputo, Moçambique
Telefone: +258 84 123 4567 | amina@example.com
linkedin.com/in/amina-macuacua

FORMAÇÃO
2021 – presente  Licenciatura em Contabilidade, Universidade Eduardo Mondlane
2016 – 2020  Ensino secundário

COMPETÊNCIAS
Microsoft Excel avançado, Contabilidade financeira, comunicação, C++ básico, Gestão de projectos`;

const SKILLS = [
  { id: 1, names: ["Microsoft Excel", "Excel"] },
  { id: 2, names: ["Comunicação", "Communication"] },
  { id: 3, names: ["C++"] },
  { id: 4, names: ["R"] },
  { id: 5, names: ["Python"] },
  { id: 6, names: ["Gestão de projectos", "Gestão de projetos", "Project management"] },
];

const INSTITUTIONS = [
  { id: "uem", name: "Universidade Eduardo Mondlane", shortName: "UEM" },
  { id: "up", name: "Universidade Pedagógica", shortName: "UP" },
  { id: "isctem", name: "Instituto Superior de Ciências e Tecnologia de Moçambique", shortName: "ISCTEM" },
];

describe("findPhone", () => {
  it("reads Mozambican mobiles written in common ways", () => {
    expect(findPhone("Tel: +258 84 123 4567")).toBe("841234567");
    expect(findPhone("Contacto 00258-86-765-4321")).toBe("867654321");
    expect(findPhone("Cel. 821234567")).toBe("821234567");
    expect(findPhone("85.123.4567")).toBe("851234567");
  });

  it("ignores numbers that are not Mozambican mobiles", () => {
    expect(findPhone("Tel: 21 123 456")).toBeNull(); // landline
    expect(findPhone("NUIT 881234567")).toBeNull(); // 88 is not a mobile prefix
    expect(findPhone("Ano 2021 – 2024")).toBeNull();
    expect(findPhone("ref 98412345678")).toBeNull(); // part of a longer number
  });
});

describe("findLinkedin", () => {
  it("normalises profile links", () => {
    expect(findLinkedin("linkedin.com/in/amina-macuacua")).toBe("https://www.linkedin.com/in/amina-macuacua");
    expect(findLinkedin("https://mz.linkedin.com/in/amina_m/")).toBe("https://www.linkedin.com/in/amina_m");
  });

  it("ignores company pages and missing links", () => {
    expect(findLinkedin("linkedin.com/company/handson")).toBeNull();
    expect(findLinkedin("no link here")).toBeNull();
  });
});

describe("findName", () => {
  it("skips headings and splits first, middle and last names", () => {
    expect(findName(CV)).toEqual({ firstName: "Amina", middleName: "José", surname: "Macuácua" });
  });

  it("keeps connecting words and accepts a 'Nome:' label", () => {
    expect(findName("Nome: Joana Maria dos Santos\nEmail: j@example.com")).toEqual({
      firstName: "Joana",
      middleName: "Maria dos",
      surname: "Santos",
    });
  });

  it("returns nothing when no line looks like a name", () => {
    expect(findName("Experiência profissional\nContabilista na empresa X desde 2022")).toEqual({
      firstName: null,
      middleName: null,
      surname: null,
    });
  });
});

describe("findSkills", () => {
  it("matches names and aliases, ignoring accents and case", () => {
    expect(findSkills(CV, SKILLS).map((s) => s.id)).toEqual([1, 2, 3, 6]);
  });

  it("does not match one-letter names or parts of words", () => {
    expect(findSkills("Resultados e Relatórios", SKILLS)).toEqual([]);
    expect(findSkills("Pythonic style", SKILLS)).toEqual([]);
  });
});

describe("findInstitutions", () => {
  it("matches full names and capitalised short names in order of appearance", () => {
    expect(findInstitutions("ISCTEM (2019) e depois Universidade Eduardo Mondlane", INSTITUTIONS).map((i) => i.id)).toEqual(["isctem", "uem"]);
  });

  it("does not match a short name written as an ordinary word", () => {
    expect(findInstitutions("Fui promovida e subi up no ranking", INSTITUTIONS)).toEqual([]);
    expect(findInstitutions("Estudei na UP em Maputo", INSTITUTIONS).map((i) => i.id)).toEqual(["up"]);
  });
});

describe("parseCv", () => {
  it("combines every rule", () => {
    const s = parseCv(CV, { skills: SKILLS, institutions: INSTITUTIONS });
    expect(s).toMatchObject({
      firstName: "Amina",
      surname: "Macuácua",
      phoneNumber: "841234567",
      linkedinUrl: "https://www.linkedin.com/in/amina-macuacua",
      institutions: [{ id: "uem", name: "Universidade Eduardo Mondlane" }],
    });
    expect(countSuggestions(s)).toBe(1 + 1 + 1 + 4 + 1);
  });

  it("normalise strips accents", () => {
    expect(normalise("Gestão de Projectos")).toBe("gestao de projectos");
  });
});
