const aiMockData = {
    "Kyoto": {
        stops: [
            {
                city: "Kyoto (Classic)",
                activities: [
                    { name: "Fushimi Inari Shrine Hike", cost: 0, category: "Sightseeing" },
                    { name: "Traditional Tea Ceremony", cost: 35, category: "Culture" },
                    { name: "Nishiki Market Food Tour", cost: 50, category: "Food" }
                ]
            },
            {
                city: "Kyoto (Nature)",
                activities: [
                    { name: "Arashiyama Bamboo Grove", cost: 0, category: "Sightseeing" },
                    { name: "Kinkaku-ji (Golden Pavilion)", cost: 5, category: "Sightseeing" },
                    { name: "Zen Meditation at Tenryu-ji", cost: 20, category: "Culture" }
                ]
            }
        ],
        packing: ["Comfortable walking shoes", "Handkerchief", "Portable battery", "Reusable water bottle"]
    },
    "Paris": {
        stops: [
            {
                city: "Paris (Iconic)",
                activities: [
                    { name: "Eiffel Tower Sunset", cost: 25, category: "Sightseeing" },
                    { name: "Louvre Museum Highlights", cost: 20, category: "Culture" },
                    { name: "Seine River Cruise", cost: 15, category: "Sightseeing" }
                ]
            },
            {
                city: "Paris (Gastronomy)",
                activities: [
                    { name: "Pastry & Macaron Class", cost: 80, category: "Food" },
                    { name: "Wine & Cheese Tasting", cost: 60, category: "Food" },
                    { name: "Montmartre Artist Walk", cost: 0, category: "Culture" }
                ]
            }
        ],
        packing: ["Beret", "Scarf", "Stylish walking shoes", "Universal adapter"]
    },
    "New York": {
        stops: [
            {
                city: "Manhattan (Skyline)",
                activities: [
                    { name: "Top of the Rock Observation", cost: 40, category: "Sightseeing" },
                    { name: "Times Square & Broadway Show", cost: 120, category: "Entertainment" },
                    { name: "Central Park Bike Rental", cost: 30, category: "Recreation" }
                ]
            },
            {
                city: "Brooklyn (Vibe)",
                activities: [
                    { name: "Brooklyn Bridge Walk", cost: 0, category: "Sightseeing" },
                    { name: "DUMBO Photo Session", cost: 0, category: "Art" },
                    { name: "Williamsburg Brewery Crawl", cost: 45, category: "Food" }
                ]
            }
        ],
        packing: ["City map app", "Light jacket", "Credit card (tap to pay)", "Sunglasses"]
    },
    "London": {
        stops: [
            {
                city: "London (Historic)",
                activities: [
                    { name: "Tower of London Tour", cost: 30, category: "Culture" },
                    { name: "Big Ben & Westminster Walk", cost: 0, category: "Sightseeing" },
                    { name: "British Museum Exploration", cost: 0, category: "Culture" }
                ]
            },
            {
                city: "London (Modern)",
                activities: [
                    { name: "The Shard View", cost: 35, category: "Sightseeing" },
                    { name: "Borough Market Lunch", cost: 25, category: "Food" },
                    { name: "Southbank Evening Stroll", cost: 0, category: "Leisure" }
                ]
            }
        ],
        packing: ["Umbrella", "Oyster card", "Raincoat", "Power bank"]
    },
    "Dubai": {
        stops: [
            {
                city: "Dubai (Modern)",
                activities: [
                    { name: "Burj Khalifa Top Floor", cost: 50, category: "Sightseeing" },
                    { name: "Dubai Mall Fountain Show", cost: 0, category: "Entertainment" },
                    { name: "Sky Views Observatory", cost: 30, category: "Adrenaline" }
                ]
            },
            {
                city: "Dubai (Old Town)",
                activities: [
                    { name: "Abra Boat Ride (Creek)", cost: 1, category: "Transport" },
                    { name: "Gold & Spice Souk Walk", cost: 0, category: "Shopping" },
                    { name: "Museum of the Future", cost: 40, category: "Tech" }
                ]
            }
        ],
        packing: ["Light linen clothing", "Sunscreen (SPF 50)", "Hat", "Flip flops"]
    },
    "Tokyo": {
        stops: [
            {
                city: "Tokyo (Futuristic)",
                activities: [
                    { name: "Shibuya Crossing Experience", cost: 0, category: "Sightseeing" },
                    { name: "TeamLab Borderless Art", cost: 30, category: "Art" },
                    { name: "Akihabara Tech Safari", cost: 0, category: "Tech" }
                ]
            },
            {
                city: "Tokyo (Tradition)",
                activities: [
                    { name: "Senso-ji Temple Visit", cost: 0, category: "Culture" },
                    { name: "Ueno Park Museum Hop", cost: 15, category: "Culture" },
                    { name: "Tsukiji Outer Market Breakfast", cost: 40, category: "Food" }
                ]
            }
        ],
        packing: ["Suica/Pasmo card", "Google Translate app", "Comfortable socks", "Pocket Wi-Fi"]
    }
};

module.exports = aiMockData;
