// The Build Your Own Pasta Bowl menu, from graffitipasta.com. Change the menu here and nowhere else.
//   c      one letter that saved bowls and shared links use. Never change it or give it to something new.
//          To take an item off the menu, delete its line; old bowls will simply leave it out.
//   words  what it adds to the flavor: creamy rich tangy smoky herby fresh sweet savory garlicky earthy bright nutty
//   m      [creamy, heat, fresh, hearty], for the four flavor bars
//   say    how it reads in the flavor description
const PASTA = [
  { c: 'a', name: 'Fresh House-Made Spaghetti', short: 'Spaghetti', m: [0, 0, 0, 1], words: {}, say: 'Tender house-made spaghetti' },
  { c: 'b', name: 'Fresh House-Made Spinach Spaghetti', short: 'Spinach Spaghetti', m: [0, 0, 1, 1], words: { earthy: 1 }, say: 'House-made spinach spaghetti, soft and a little earthy,' },
  { c: 'c', name: 'Zucchini Zoodles', short: 'Zoodles', m: [0, 0, 2, 0], words: { fresh: 2 }, say: 'Light, crisp zucchini zoodles' },
  { c: 'd', name: 'Cheese Tortellini', short: 'Tortellini', m: [1, 0, 0, 2], words: { rich: 1 }, say: 'Plump cheese tortellini' },
  { c: 'e', name: 'Linguine', short: 'Linguine', m: [0, 0, 0, 1], words: {}, say: 'Silky ribbons of linguine' },
  { c: 'f', name: 'Fettuccine', short: 'Fettuccine', m: [0, 0, 0, 1], words: {}, say: 'Wide, flat ribbons of fettuccine' },
  { c: 'g', name: 'Cavatappi (Mac Noodles)', short: 'Cavatappi', m: [0, 0, 0, 1], words: {}, say: 'Springy cavatappi corkscrews' },
  { c: 'j', name: 'House-Made Fusilli', short: 'Fusilli', m: [0, 0, 0, 1], words: {}, say: 'Springy house-made fusilli spirals' },
  { c: 'k', name: 'Ziti', short: 'Ziti', m: [0, 0, 0, 1], words: {}, say: 'Smooth, hearty tubes of ziti' },
  { c: 'h', name: 'Gluten Free Penne', short: 'GF Penne', m: [0, 0, 0, 1], words: {}, say: 'Gluten free penne with a good bite' },
  { c: 'i', name: 'Bowtie', short: 'Bowties', m: [0, 0, 0, 1], words: {}, say: 'Chewy little bowties' },
];
const SAUCE = [
  { c: 'a', name: 'Marinara', m: [0, 0, 1, 1], words: { tangy: 3, sweet: 1 }, say: 'bright, tangy marinara' },
  { c: 'b', name: 'Pesto Sauce', m: [1, 0, 2, 0], words: { herby: 3, nutty: 1 }, say: 'big, green, herby pesto' },
  { c: 'c', name: 'Creamy Pesto', note: 'Alfredo & Pesto', m: [3, 0, 1, 1], words: { creamy: 3, herby: 2 }, say: 'Alfredo swirled with herby pesto' },
  { c: 'd', name: 'Alfredo', m: [4, 0, 0, 1], words: { creamy: 3, rich: 2 }, say: 'rich, velvety Alfredo' },
  { c: 'e', name: 'Jerk Alfredo Sauce', m: [3, 2, 0, 1], words: { creamy: 3, smoky: 1, savory: 2 }, say: 'creamy Alfredo with warm jerk spice' },
  { c: 'f', name: 'Lemon Alfredo', m: [3, 0, 2, 1], words: { creamy: 3, bright: 2 }, say: 'creamy Alfredo with a squeeze of lemon' },
  { c: 'g', name: 'Cheese Sauce', m: [4, 0, 0, 2], words: { creamy: 2, rich: 3 }, say: 'gooey, melty cheese sauce' },
  { c: 'h', name: 'Olive Oil & Garlic', m: [0, 0, 1, 0], words: { garlicky: 3, savory: 1 }, say: 'olive oil and plenty of toasty garlic' },
  { c: 'i', name: 'Olive Oil', m: [0, 0, 1, 0], words: { fresh: 2, savory: 1 }, say: 'smooth, simple olive oil' },
  { c: 'j', name: 'Butter', m: [2, 0, 0, 0], words: { rich: 3 }, say: 'melted butter, simple and rich' },
  { c: 'k', name: 'Pink Sauce', note: 'Alfredo & Marinara', m: [3, 0, 1, 1], words: { creamy: 3, tangy: 2 }, say: 'a creamy, tangy mix of Alfredo and marinara' },
  { c: 'l', name: 'Creamy Scrambled Eggs', m: [3, 0, 0, 2], words: { creamy: 2, savory: 2 }, say: 'soft, creamy scrambled eggs' },
  { c: 'm', name: 'Wasabi Marinara', m: [0, 3, 1, 1], words: { tangy: 3 }, say: 'tangy marinara with a sharp wasabi zing' },
  { c: 'n', name: 'Pesto Marinara', m: [0, 0, 2, 1], words: { tangy: 2, herby: 3 }, say: 'tangy marinara stirred with basil-green pesto' },
  { c: 'o', name: 'Chipotle Cream Sauce', m: [3, 2, 0, 1], words: { creamy: 3, smoky: 3 }, say: 'smoky, creamy chipotle sauce' },
];
// rank: when there is a lot in the bowl, the highest ranked get their own words and the rest are listed.
const VEGGIES = [
  { c: 'a', name: 'Italian Pico', rank: 5, m: [0, 0, 2, 0], words: { fresh: 2, bright: 1 }, say: 'Italian pico adds a cool, juicy crunch' },
  { c: 'b', name: 'Tri Colored Bell Peppers', low: 'bell peppers', rank: 4, m: [0, 0, 1, 0], words: { sweet: 2 }, say: 'bell peppers bring a sweet snap' },
  { c: 'c', name: 'Red Onions', rank: 2, m: [0, 0, 1, 0], words: { savory: 1 }, say: 'red onions add a sharp little bite' },
  { c: 'd', name: 'Calabrese Chilis', low: 'Calabrese chilis', rank: 8, m: [0, 3, 0, 0], words: { savory: 1 }, say: 'Calabrese chilis light a slow, fruity fire' },
  { c: 'e', name: 'Roasted Corn', rank: 4, m: [0, 0, 1, 0], words: { sweet: 2, smoky: 1 }, say: 'roasted corn pops with sweetness' },
  { c: 'f', name: 'Garlic', rank: 3, m: [0, 0, 0, 0], words: { garlicky: 3 }, say: 'garlic goes deep in every bite' },
  { c: 'g', name: "Jalapeño's", label: 'Jalapeños', rank: 7, m: [0, 2, 1, 0], words: { bright: 1 }, say: 'jalapeños bring a bright, green heat' },
  { c: 'h', name: 'Heirloom Cherry Tomatoes', rank: 5, m: [0, 0, 2, 0], words: { sweet: 1, fresh: 2 }, say: 'heirloom cherry tomatoes burst sweet and juicy' },
  { c: 'i', name: 'Arugula', rank: 5, m: [0, 0, 2, 0], words: { fresh: 2, bright: 1 }, say: 'arugula adds a peppery, leafy finish' },
  { c: 'j', name: 'Chopped Broccolini', rank: 3, m: [0, 0, 2, 0], words: { earthy: 2 }, say: 'broccolini gives it a tender crunch' },
  { c: 'k', name: 'Mushrooms', rank: 4, m: [0, 0, 0, 1], words: { earthy: 3, savory: 1 }, say: 'mushrooms go deep and earthy' },
  { c: 'l', name: 'Sun Dried Tomatoes', low: 'sun dried tomatoes', rank: 6, m: [0, 0, 0, 0], words: { tangy: 2, sweet: 1 }, say: 'sun dried tomato strips hit sweet, chewy and tart' },
  { c: 'm', name: 'Shredded Mozzarella', low: 'mozzarella', rank: 6, m: [2, 0, 0, 1], words: { rich: 1, creamy: 1 }, say: 'mozzarella melts into long, happy strings' },
  { c: 'n', name: 'Herbed Whipped Ricotta Cheese', low: 'whipped ricotta', rank: 7, m: [2, 0, 1, 1], words: { creamy: 2, herby: 1 }, say: 'herbed whipped ricotta lands like a cool cloud' },
];
const PROTEIN = [
  { c: 'o', name: 'Meatball', rank: 10, m: [0, 0, 0, 3], words: { savory: 3 }, say: 'a meatball makes it a proper meal' },
  { c: 'p', name: 'Vegan Meatball', low: 'vegan meatball', rank: 10, m: [0, 0, 0, 2], words: { savory: 2 }, say: 'a vegan meatball makes it hearty' },
  { c: 'q', name: 'Roasted Chicken', rank: 9, m: [0, 0, 0, 2], words: { savory: 2 }, say: 'tender roasted chicken keeps it hearty' },
  { c: 'r', name: 'Skin On Salmon', rank: 10, m: [1, 0, 0, 2], words: { rich: 2 }, say: 'skin on salmon adds a rich, buttery flake' },
  { c: 's', name: 'Shrimp', rank: 10, m: [0, 0, 1, 2], words: { savory: 1, bright: 1 }, say: 'shrimp bring a sweet, juicy snap' },
  { c: 't', name: 'Shredded Meatballs', rank: 9, m: [0, 0, 0, 3], words: { savory: 3 }, say: 'shredded meatballs get into every forkful' },
  { c: 'u', name: 'Bacon Bits', rank: 8, m: [0, 0, 0, 1], words: { smoky: 2, savory: 1 }, say: 'bacon bits add a smoky, salty crunch' },
  { c: 'v', name: 'Shredded Brisket', rank: 10, m: [0, 0, 0, 3], words: { smoky: 1, rich: 2 }, say: 'shredded brisket turns it rich and beefy' },
];
// The finishing touch. These go on last, sit on top of everything, and get their own line in the description.
const GARNISH = [
  { c: 'w', name: 'Italian Parsley', note: 'Chopped', m: [0, 0, 1, 0], words: { fresh: 1 }, say: 'chopped Italian parsley' },
  { c: 'x', name: 'Basil Leaves', note: 'Chiffonade cut', m: [0, 0, 1, 0], words: { herby: 1 }, say: 'ribbons of fresh basil' },
  { c: 'y', name: 'Grated Parmesan Cheese', m: [0, 0, 0, 0], words: { savory: 1, nutty: 1 }, say: 'a snowfall of grated Parmesan' },
  { c: 'z', name: 'Toasted Lemon Wheel', m: [0, 0, 1, 0], words: { bright: 2 }, say: 'a toasted lemon wheel to squeeze over the top' },
];
const TOPPINGS = [...VEGGIES, ...PROTEIN, ...GARNISH];
const pick = (list, c) => list.find(i => i.c === c);
const label = i => i.label || i.name;
const low = i => i.low || label(i).toLowerCase();
if (typeof module !== 'undefined') module.exports = { PASTA, SAUCE, VEGGIES, PROTEIN, GARNISH, TOPPINGS, pick, label, low };
