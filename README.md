# Cíle a přání

🇨🇿 [Česky](#česky) · 🇬🇧 [English](#english)

![Seznam cílů a přání / List of goals and wishes](nahled.png)

*Na obrázku jsou vymyšlená data. / The picture shows made-up data.*

# Česky

Seznam věcí, které nejdou udělat hned: výlet na hory, nový jazyk, malování kuchyně. Zapíšeš přání, časem k němu přidáš plán a jednou ho odškrtneš.

## Co umí

- ke každému přání vlastní plán a na kolik dní to je
- ikonku vybere sama podle textu, třeba 🏔️ k horám nebo 📚 k učení; můžeš si taky napsat vlastní emoji na začátek názvu
- splněné věci zůstávají dole i s datem, takže vidíš, co se už povedlo
- všechno jde upravit přímo v kartě

## Instalace

Potřebuješ integraci **Místní seznam úkolů** (Local to-do) a v ní seznam `Cíle a přání`, z něj vznikne `todo.cile_a_prani`.

1. Stáhni [`cile-a-prani.js`](cile-a-prani.js) a nahraj ho v HA do složky `config/www/`.
2. V nastavení dashboardů otevři **Zdroje** a přidej `/local/cile-a-prani.js` jako JavaScript modul.
3. Přidej na dashboard kartu:

```yaml
type: custom:cile-prani-card
entity: todo.cile_a_prani
```

Kdo používá HACS, může místo prvních dvou kroků přidat `https://github.com/tomaszbrna/ha-cile-a-prani` jako vlastní repozitář typu Dashboard.

## Nastavení

| Volba | Co dělá |
|---|---|
| `entity` | seznam, do kterého se přání ukládají |
| `title` | nadpis karty |

Přání zůstávají v tvém Home Assistantu, karta nic nikam neposílá.

## Licence

MIT. Karta vznikla pro osobní použití s pomocí AI (Claude).

# English

A list for things you can't do right away: a trip to the mountains, a new language, painting the kitchen. Write down a wish, add a plan over time and tick it off one day.

The card's texts are in Czech only.

## Features

- a plan of your own for every wish, and how many days it takes
- an icon picked from Czech keywords in the text, such as 🏔️ for mountains or 📚 for learning; or start the name with your own emoji
- finished things stay at the bottom with their date, so you can see what worked out
- everything can be edited in the card

## Installation

You need the **Local to-do** integration with a list named `Cíle a přání`, which creates `todo.cile_a_prani`.

1. Download [`cile-a-prani.js`](cile-a-prani.js) and copy it to `config/www/` in Home Assistant.
2. In the dashboard settings open **Resources** and add `/local/cile-a-prani.js` as a JavaScript module.
3. Add the card to a dashboard:

```yaml
type: custom:cile-prani-card
entity: todo.cile_a_prani
```

If you use HACS, you can replace the first two steps by adding `https://github.com/tomaszbrna/ha-cile-a-prani` as a custom repository of type Dashboard.

## Options

| Option | What it does |
|---|---|
| `entity` | to-do list that stores the wishes |
| `title` | card title |

Your wishes stay in your Home Assistant. The card sends nothing anywhere.

## Licence

MIT. Made for personal use with the help of AI (Claude).
