import { redis } from "bun"

class SHAScript<Y> {
    #sha: string
    #scriptLua: string
    #manyKeys: string
    #fun: (result: unknown) => Y | Promise<Y>

    constructor (sha: string, scriptLua: string, manyKeys: number, fun: (result: unknown) => Y | Promise<Y>) {
        this.#sha = sha
        this.#scriptLua = scriptLua
        this.#manyKeys = manyKeys.toString()
        this.#fun = fun
    }

    static async createSHAScript<T>(scriptLua: string, manyKeys: number, fun: (result: unknown) => T | Promise<T>): Promise<SHAScript<T>> {
        const sha = await redis.send("SCRIPT", ["LOAD", scriptLua]) as string
        return new SHAScript(sha, scriptLua, manyKeys, fun)
    }

    async run(...argv: string[]): Promise<Y> {
        try {
            return this.#fun(await redis.send("EVALSHA", [this.#sha, this.#manyKeys, ...argv]) as unknown)
        } catch (err) {
            const errr = err as Error
            if (errr.message.includes("NOSCRIPT")) {
                this.#sha = await redis.send("SCRIPT", ["LOAD", this.#scriptLua]) as string
                return this.#fun(await redis.send("EVALSHA", [this.#sha, this.#manyKeys, ...argv]) as unknown)
            } 
            throw errr
    }
}
}

const classRateLimiter = await SHAScript.createSHAScript(
    `
        local key = KEYS[1]
        local limit = tonumber(ARGV[1])
        local duration = tonumber(ARGV[2])
        local current = redis.call("INCR", key)

        if current == 1 then
            redis.call("EXPIRE", key, duration)
        end
        if current > limit then
            return 0
        else
            return 1
        end
    `,
    1,
    (result) => {
        return result ? "OK" : null
    }
)

const classSesionSigunUp = await SHAScript.createSHAScript(
    `
        local sessionId = KEYS[1]
        local usernameId = KEYS[2]
        local username = ARGV[1]
        local name = ARGV[2]
        local password = ARGV[3]
        local send = redis.call("EXISTS", usernameId)

        if send == 1 then
            return 0
        else
            redis.call("HSET", usernameId, "name", name, "password", password)
            redis.call("EXPIRE", usernameId, 900)
            redis.call("SET", sessionId, username, "EX", 900)
            return 1
        end 
    `,
    2,
    (result) => {
        return result ? "OK": null
    }
)

const classSessionUser = await SHAScript.createSHAScript(
    `
        local uuidKey = KEYS[1]
        local sessionKey = KEYS[2]
        local name = ARGV[1]
        local username = ARGV[2]
        local role = ARGV[3]
        local uuid = ARGV[4]

        redis.call("SET", sessionKey, uuid, "EX", 7200)
        redis.call("HSET", uuidKey, "name", name, "username", username, "role", role)
        redis.call("EXPIRE", uuidKey, 7200)
        return "OK"
    `,
    2,
    (result) => result as "OK"
)

const classOTP = await SHAScript.createSHAScript(
    `
        local sessionId = KEYS[1]
        local keyChatId = KEYS[2]
        local otp = ARGV[1]
        local chatId = ARGV[2]
        local isExisting = redis.call("GET", sessionId)
        local ischatIdExisting = redis.call("GET", keyChatId)
        if not isExisting then
            return 0
        elseif ischatIdExisting then
            return -1
        else
            local usernameKey = "signup_username:" .. isExisting
            redis.call("HSET", usernameKey, "chatId", chatId)
            redis.call("EXPIRE", usernameKey, 900)
            redis.call("EXPIRE", sessionId, 900)
            redis.call("SET", keyChatId, otp, "EX", 900)
            return 1
        end
    `,
    2,
    (result) => {
        return result as (-1 | 0 | 1)
    }
)

const classCheckOTPAndGetData = await SHAScript.createSHAScript(
    `
        local sessionId = KEYS[1]
        local otp = ARGV[1]
        local isExisting = redis.call("GET", sessionId)
        if not isExisting then
            return 0
        else
            local usernameKey = "signup_username:" .. isExisting
            local raw = redis.call("HGETALL", usernameKey)
            local data = {}
            
            for i = 1, #raw, 2 do
                local field = raw[i]
                local value = raw[i+1]
                data[field] = value
            end
            data["username"] = isExisting
            local signup_otp = "signup_otp:" .. data["chatId"]
            local otpReal = redis.call("GET", signup_otp)
            if otp == otpReal then
                redis.call("DEL", sessionId, usernameKey, signup_otp)
                return cjson.encode(data)
            else
                return -1
            end
        end
    `,
    1,
    (result) => {
        return typeof result === "number" ? (result as 0 | -1) : (JSON.parse(result as string) as {
            name: string;
            username: string;
            password: string;
            chatId: string;
        })
    }
)

const classCountSignup = await SHAScript.createSHAScript(`
    local session = KEYS[1]
    local checkUser = redis.call("GET", session)
    
    if not checkUser then
        return 0
    else
        return redis.call("HLEN", "signup_username:" .. checkUser)
    end
`,
1,
(result) => result as 0 | 2 | 3
)

export const rateLimiter = classRateLimiter.run.bind(classRateLimiter)
export const createSession = classSessionUser.run.bind(classSessionUser)
export const createSignUp = classSesionSigunUp.run.bind(classSesionSigunUp)
export const setOtp = classOTP.run.bind(classOTP)
export const checkOTPAndGetData = classCheckOTPAndGetData.run.bind(classCheckOTPAndGetData)
export const countSignup = classCountSignup.run.bind(classCountSignup)