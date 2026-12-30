# ☕ Pourover — A Precision Brewing Timer

A beautiful, no-nonsense pourover timer for coffee nerds. Built as a single HTML file. No app store. No subscriptions. No drama.

---

## ✨ Features

- ⏱️ **Step-by-step timer** — guides you through each pour with a countdown, so you never have to guess
- ⚖️ **Auto-scaling** — input your coffee grams and the water amounts scale automatically to your ratio
- 📖 **Built-in recipes** — includes Tetsu Kasuya's 4:6 and 10-pour methods, James Hoffmann's 1-cup V60, Lance Hedrick's One and Done, Onyx's V60, and a few variations
- 🧪 **Custom recipes** — build and save your own pour sequences with full control over grams, timing, and draw-down
- 🫘 **Session logging** — tag your beans, jot tasting notes, and save every brew to history
- 📷 **Bag scanning** — photograph a bag of beans and Claude notes down the name, brand, process, tasting notes and anything else on the label (needs your own [Anthropic API key](https://platform.claude.com/settings/keys) and a connection)
- 📱 **Works on your phone** — add it to your home screen and it runs like a native app (no App Store required)
- ✈️ **Works offline** — open it once with a connection and it keeps brewing without one
- 💾 **Saves everything locally** — recipes and history live in your browser, no account needed

---

## 🚀 Using It

Just visit **[beantime.gloriamingzhu.com](https://beantime.gloriamingzhu.com)** in any browser.

On iPhone: tap the share icon → **Add to Home Screen** for a native app-like experience.

---

## 🫗 The 4:6 Method

Developed by World Brewers Cup champion **Tetsu Kasuya**, the 4:6 method divides your total water into two phases:

- **First 40%** — split into two pours, controls sweetness and acidity
- **Last 60%** — split into remaining pours, controls strength and body

It's a systematic approach that makes dialing in your cup actually repeatable. No more "I think it was good but I have no idea what I did."

---

## 🛠️ Tech

One `.html` file. Vanilla JS. Zero dependencies. Zero build steps.

To release a change, publish the files. Phones with the site saved pick it up the next time they open it online. If you add a file the app needs offline, list it in `sw.js`.

Bag photos go straight from your browser to the Claude API and aren't kept by the site. Your API key is saved only in your browser.

Data is stored in `localStorage` — meaning your recipes and history persist between visits on the same device and browser.

---

## ☕ Made by

[Gloria](https://www.gloriamingzhu.com/) — coffee obsessive designer.
