const fs = require("fs");

// Categories + Titles
const categoryTitles = {
  music: ["Live Concert Night","DJ Party","Indie Music Fest","Acoustic Evening"],
  tech: ["AI Summit","Web Bootcamp","Startup Pitch","Tech Conference"],
  food: ["Food Festival","Cooking Class","Street Food Fest"],
  education: ["Career Seminar","Workshop","Skill Training"],
  business: ["Startup Meetup","Business Summit","Networking Event"],
  sports: ["Cricket Match","Football League","Fitness Camp"],
  arts: ["Art Exhibition","Photography Workshop","Painting Class"],
  health: ["Yoga Camp","Meditation Session","Wellness Talk"]
};

// Cities
const cities = ["Delhi","Mumbai","Lucknow","Jaipur","Bengaluru","Hyderabad","Pune","Kolkata"];

const categories = Object.keys(categoryTitles);

// 🔥 UNIQUE IMAGE FUNCTION (NO DUPLICATE EVER)
function getImage(category, i) {
  return `https://picsum.photos/seed/${category + i}/600/400`;
}

const events = [];

for (let i = 1; i <= 100; i++) {

  const category = categories[Math.floor(Math.random() * categories.length)];
  const title = categoryTitles[category][Math.floor(Math.random() * categoryTitles[category].length)];
  const city = cities[Math.floor(Math.random() * cities.length)];

  events.push({
    id: i,
    title: title,
    category: category,
    location: city,
    city: city,
    state: "India",
    price: Math.random() > 0.4 ? Math.floor(Math.random() * 2000) : 0,
    image: getImage(category, i), // ✅ UNIQUE IMAGE
    date: `Feb ${String((i % 28)+1).padStart(2,"0")}, 2026`,
    organizer: `${category} Organizer`,
    description: `Join ${title} in ${city}. Amazing experience awaits.`,

    // EXTRA DATA
    agenda: [
      { time: "09:30 AM", activity: "Registration" },
      { time: "10:00 AM", activity: "Main Session" },
      { time: "12:00 PM", activity: "Networking" }
    ],
    speakers: [
      {
        name: "John Doe",
        role: "Expert Speaker",
        image: "https://randomuser.me/api/portraits/men/32.jpg"
      }
    ],
    comments: [
      {
        user: "User",
        message: "Great event!",
        rating: 5
      }
    ]
  });
}

// FINAL JSON
const data = {
  categories: [
    { id: "all", name: "All" },
    { id: "food", name: "Food & Drink" },
    { id: "tech", name: "Technology" },
    { id: "music", name: "Music" },
    { id: "health", name: "Health & Wellness" },
    { id: "business", name: "Business" },
    { id: "education", name: "Education" },
    { id: "sports", name: "Sports" },
    { id: "arts", name: "Arts" }
  ],
  events: events
};

// SAVE FILE
fs.writeFileSync("events.json", JSON.stringify(data, null, 2));

console.log("✅ events.json AUTO CREATED SUCCESSFULLY!");