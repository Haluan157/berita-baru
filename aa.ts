import { Bot } from "grammy"

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN!)

bot.command("start", async (ctx) => {
    const chatId = ctx.chat.id
    await ctx.reply("Chat ID Anda adalah: " + chatId)
})

bot.start()