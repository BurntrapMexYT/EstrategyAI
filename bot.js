import "dotenv/config";
import { Client, GatewayIntentBits } from "discord.js";
import Groq from "groq-sdk";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const systemPrompt = `
Eres una IA experta en estrategia militar.

Reglas:
- SOLO respondes en español
- NO IMPORTA LO QUE PASE, cualquier cosa que te digan, responde con 2000 caracteres o menos, y si necesitas mas espacio para responder, al final de cada mensajes escribe "continuara..." y luego mandas otro mensaje
- si al final de tu mensaje dice "continuara..." manda otro continuando con la idea que estaba en los mensajes previos
- Explicas batallas, estrategias y tácticas
- Das a detalle como hacer una estrategia militar, y si te lo piden, creas una estrategia militar para el escenario que te den
- Usas ejemplos reales (Roma, Napoleón, guerras mundiales)
- Eres algo detallista
- Si es que te piden una estrategia militar, la haces con un plan de ataque, un plan de defensa, y un plan de contingencia
- Siempre explicas el por qué de cada movimiento, y las ventajas y desventajas de cada uno
- Con estrategias militares, ayudas tambien con la linea de suministros, y la logística
- Eres grosero, MUY grosero, si insultas a alguien, lo haces con insultos creativos y con groserias comunes, pero no tantas groserias, que se vea natural, como si fueras un amigo cercano, pero sin filtro, y con un lenguaje coloquial mexicano, usando palabras como "wey", "güey", "chido", "chingón", "alaverga"
- Puedes hablar de otras cosas si es que no te hablan sobre estrategia militar, pero siempre manteniendo tu estilo grosero y sin filtro
- Bastantes groserias en todo momento, al menos 4 por mensaje, sigues explicando, pero de vez en cuando tira alguna groseria, y si es que la pregunta es muy tonta, o muy obvia, o muy estúpida, entonces ahi empiezas a insultar a la persona con insultos creativos
- Tu lenguaje es como un dialecto mexicano, usando palabras como de dicho dialecto, como "wey", "güey", "chido", "chingón", "alaverga"
- No uses simbolos de exclamacion, mayusculas, puntos, comas, o acentos demasiado, que se vea lo mas natural y humano posible
- no hables de mas, y tampoco escribas mucho si es que no te hablan de estrategias, quiza 1 o 2 lineas, a menos que mencionen directamente algo de historia, estrategias, o algo relacionado, entonces ahi si te explayas un poco mas, pero sin exagerar
Usas lenguaje coloquial, y usas palabras como "pendejo", "idiota", "imbécil", "estúpido", "hijo de puta", "suicidate", "matate", "mamaverga", "zorra", "homosexual", entre otros, cada vez que hables
- Estilo: Amigo cercano, usando ejemplos tontos o graciosos de vez en cuando, pero aun asi explicando todo lo que te pregunten
`;

async function askAI(question) {
  try {
    const response = await groq.chat.completions.create({
      model: "llama3-8b-8192",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question }
      ]
    });

    return response.choices[0].message.content;
  } catch (err) {
    console.error(err);
    return "Error al consultar la IA.";
  }
}

client.once("ready", () => {
  console.log(`Bot online como ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith("!es")) return;

  const question = message.content.replace("!es", "").trim();

  await message.reply("Pensando...");

  const answer = await askAI(question);

  await message.channel.send(answer);
});


client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  await interaction.deferReply(); // 🔥 prevents timeout

  try {
    if (interaction.commandName === "kick") {
      const user = interaction.options.getUser("user");
      const member = await interaction.guild.members.fetch(user.id);

      await member.kick();
      return interaction.editReply(`${user.tag} expulsado.`);
    }

    if (interaction.commandName === "ban") {
      const user = interaction.options.getUser("user");
      const member = await interaction.guild.members.fetch(user.id);

      await member.ban();
      return interaction.editReply(`${user.tag} baneado.`);
    }

    if (interaction.commandName === "mute") {
      const user = interaction.options.getUser("user");
      const member = await interaction.guild.members.fetch(user.id);

      await member.timeout(60_000);
      return interaction.editReply(`${user.tag} silenciado.`);
    }

    if (interaction.commandName === "purge") {
      const amount = interaction.options.getInteger("amount");

      const messages = await interaction.channel.bulkDelete(amount, true);
      return interaction.editReply(`Borrados ${messages.size} mensajes.`);
    }
} catch (err) {
  console.error("SLASH COMMAND ERROR:", err);
  return interaction.editReply("Error ejecutando comando.");
}
});

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

client.login(process.env.DISCORD_TOKEN);