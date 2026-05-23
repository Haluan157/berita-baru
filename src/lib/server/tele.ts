import { Bot } from "grammy";
import { TELEGRAM_BOT_TOKEN } from "$env/static/private"

export const bot = new Bot(TELEGRAM_BOT_TOKEN)