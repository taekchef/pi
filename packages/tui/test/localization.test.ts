import assert from "node:assert";
import { afterEach, describe, it } from "node:test";
import { isChineseLocalizationEnabled, localizeTerminalOutput } from "../src/localization.ts";

const ORIGINAL_ENV = {
	LANG: process.env.LANG,
	LC_ALL: process.env.LC_ALL,
	LC_MESSAGES: process.env.LC_MESSAGES,
	PI_LANG: process.env.PI_LANG,
	PI_TUI_LANG: process.env.PI_TUI_LANG,
};

afterEach(() => {
	for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
		if (value === undefined) {
			delete process.env[key];
		} else {
			process.env[key] = value;
		}
	}
});

describe("Chinese TUI localization", () => {
	it("is disabled by explicit English locale", () => {
		process.env.PI_TUI_LANG = "en";
		process.env.LANG = "zh_CN.UTF-8";

		assert.equal(isChineseLocalizationEnabled(), false);
		assert.equal(localizeTerminalOutput("Keyboard Shortcuts"), "Keyboard Shortcuts");
	});

	it("translates common Pi TUI labels when enabled", () => {
		process.env.PI_TUI_LANG = "zh-CN";

		assert.equal(localizeTerminalOutput("Keyboard Shortcuts"), "快捷键");
		assert.equal(localizeTerminalOutput("Open settings menu"), "打开设置菜单");
		assert.equal(localizeTerminalOutput("No sessions found"), "未找到会话");
	});

	it("translates dynamic visible strings", () => {
		process.env.PI_TUI_LANG = "zh-CN";

		assert.equal(localizeTerminalOutput("Message 2 of 9"), "第 2 / 9 条消息");
		assert.equal(localizeTerminalOutput("(timeout 30s)"), "（超时 30 秒）");
	});

	it("leaves untranslated strings usable as English fallback", () => {
		process.env.PI_TUI_LANG = "zh-CN";

		assert.equal(
			localizeTerminalOutput("A new upstream Pi label that has not been translated yet"),
			"A new upstream Pi label that has not been translated yet",
		);
	});

	it("uses Chinese locale from LANG when no explicit override is set", () => {
		delete process.env.PI_TUI_LANG;
		delete process.env.PI_LANG;
		process.env.LANG = "zh_CN.UTF-8";

		assert.equal(isChineseLocalizationEnabled(), true);
	});
});
