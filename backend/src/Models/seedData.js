const bcrypt = require("bcrypt");

async function getSeedData() {
    const defaultPassword = await bcrypt.hash("Tourist@123", 10);
    const guidePassword = await bcrypt.hash("Guide@123", 10);
    const adminPassword = await bcrypt.hash("Admin@123", 10);

    const places = [
        {
            _id: "65e8a1111111111111111001",
            name: "Taj Mahal",
            description: "An immense mausoleum of white marble, built in Agra between 1631 and 1648 by order of the Mughal emperor Shah Jahan in memory of his favourite wife.",
            history: "The Taj Mahal was commissioned by Shah Jahan in 1631 to be built in the memory of his wife Mumtaz Mahal, a Persian princess who died giving birth to their 14th child. Construction of the mausoleum was essentially completed in 1643, but work continued on other phases of the project for another 10 years. It is believed that the Taj Mahal was completed in its entirety in 1653 at an estimated cost of 32 million rupees at that time. The construction project employed some 20,000 artisans under the guidance of a board of architects led by the court architect to the emperor, Ustad Ahmad Lahori.",
            location: {
                address: "Dharmapuri, Forest Colony, Tajganj",
                city: "Agra",
                state: "Uttar Pradesh",
                country: "India",
                lat: 27.1751,
                lng: 78.0421
            },
            images: [
                "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Finest example of Mughal architecture, a style that combines elements from Persian, Indian, and Islamic architectural styles. The white domed marble mausoleum is situated on a square plinth with four minarets framing the tomb. Pietra dura inlay with semi-precious stones adorns the cenotaphs.",
            culturalImportance: "Declared a UNESCO World Heritage Site in 1983 for being 'the jewel of Muslim art in India and one of the universally admired masterpieces of the world's heritage'. Recognized globally as one of the New Seven Wonders of the World.",
            importantEvents: [
                "1631: Commissioned upon the death of Mumtaz Mahal",
                "1648: Main mausoleum complex completed",
                "1983: Designated a UNESCO World Heritage Site",
                "2007: Voted into the New Seven Wonders of the World"
            ],
            interestingFacts: [
                "The monument changes color depending on the light: pinkish hue in early morning, milky white in evening, and soft golden under full moonlight.",
                "The four minarets were deliberately designed to lean slightly outward so that in case of an earthquake, they would fall away from the main tomb dome.",
                "Over 1,000 elephants were employed to transport building materials during the construction."
            ],
            category: "monument",
            establishedYear: 1648,
            avgVisitDurationMins: 150,
            area: "Tajganj",
            guideAvailable: true,
            audioGuideText: "Welcome to the Taj Mahal, India's most iconic monument. Commissioned in 1631 by Emperor Shah Jahan as a testament of eternal love for Mumtaz Mahal, this ivory-white marble wonder represents the zenith of Mughal art and symmetry. Notice how the four minarets lean outward to protect the central dome, and observe the intricate floral pietra dura gemstone inlays surrounding the sacred cenotaphs."
        },
        {
            _id: "65e8a1111111111111111002",
            name: "Red Fort",
            description: "A historic 17th-century fortified palace that served as the primary residence of the Mughal Emperors for nearly 200 years, located in the heart of Old Delhi.",
            history: "Commissioned by Emperor Shah Jahan in 1638, when he decided to shift his capital from Agra to Delhi (naming it Shahjahanabad). Construction began under the supervision of Ustad Ahmad Lahori and took nearly a decade, finishing in 1648. The fort was later plundered by Nadir Shah in 1739 and the British after the Rebellion of 1857.",
            location: {
                address: "Netaji Subhash Marg, Lal Qila, Chandni Chowk",
                city: "Delhi",
                state: "Delhi",
                country: "India",
                lat: 28.6562,
                lng: 77.2410
            },
            images: [
                "https://images.unsplash.com/photo-1585135497273-1a86b09fe70e?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1598324789736-4861f89564a0?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Red sandstone massive octagonal walls with Lahore Gate and Delhi Gate. Combines Persian palace architecture with Indian traditions, featuring the Diwan-i-Aam (Hall of Public Audience) and Diwan-i-Khas (Hall of Private Audience).",
            culturalImportance: "A symbol of Indian sovereignty and nationhood. Every year on India's Independence Day (15 August), the Prime Minister hoists the national flag at the Lahore Gate and delivers a nationally broadcast speech.",
            importantEvents: [
                "1648: Inception and inaugural entry by Shah Jahan",
                "1739: Sacked by Persian conqueror Nadir Shah",
                "1857: Trial of Bahadur Shah Zafar after Indian Rebellion",
                "1947: First Indian national flag hoisted by Jawaharlal Nehru"
            ],
            interestingFacts: [
                "The Red Fort was originally red and white, constructed with limestone plastered over sandstone before being repainted red by the British.",
                "It housed the legendary Peacock Throne before it was looted by Nadir Shah in 1739.",
                "The fort spans across an area of over 254 acres enclosed by 2.41 kilometers of defensive walls."
            ],
            category: "fort",
            establishedYear: 1648,
            avgVisitDurationMins: 120,
            area: "Old Delhi",
            guideAvailable: true,
            audioGuideText: "Standing before the massive red sandstone walls of Lal Qila, you are looking at the political heart of the Mughal Empire. Constructed by Shah Jahan when he established Shahjahanabad, this fort witnessed the grandeur of the Peacock Throne, the turmoil of the 1857 uprising, and the dawn of independent India. Walk through the Lahore Gate into the vibrant Chhatta Chowk bazaar."
        },
        {
            _id: "65e8a1111111111111111003",
            name: "Qutub Minar",
            description: "The world's tallest brick minaret at 72.5 meters, surrounded by ancient ruins of medieval Islamic complexes and the mysterious rust-free Iron Pillar.",
            history: "Construction was begun in 1192 by Qutb-ud-din Aibak, the founder of the Delhi Sultanate, to celebrate his victory. Only the basement was built during his lifetime. His successor Iltutmish added three more storeys, and in 1368 Firoz Shah Tughlaq rebuilt the top storey and added marble after lightning damaged it.",
            location: {
                address: "Seth Sarai, Mehrauli",
                city: "Delhi",
                state: "Delhi",
                country: "India",
                lat: 28.5245,
                lng: 77.1855
            },
            images: [
                "https://images.unsplash.com/photo-1545126178-86282ee91a26?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1608958435020-e8a7109ba809?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Fluted red sandstone tower tapering from a 14.3 meter base to 2.7 meters at the top. Five distinct storeys marked by projecting balconies supported by intricate stone stalactite corbels and engraved Quranic verses.",
            culturalImportance: "UNESCO World Heritage Site since 1993, representing the earliest and finest preserved monument of early Afghan and Indo-Islamic architecture in Northern India.",
            importantEvents: [
                "1192: Construction commenced by Qutb-ud-din Aibak",
                "1220: Three upper storeys completed by Iltutmish",
                "1368: Repairs and marble additions by Firoz Shah Tughlaq",
                "1993: UNESCO World Heritage designation"
            ],
            interestingFacts: [
                "Contains the legendary 1,600-year-old Iron Pillar of Chandragupta II, which has never rusted despite centuries of monsoon exposure.",
                "There are 379 spiral steps leading to the top balcony, which is now closed to visitors for preservation.",
                "It has survived major earthquakes in 1505 and 1803 with only minor restorations."
            ],
            category: "monument",
            establishedYear: 1192,
            avgVisitDurationMins: 90,
            area: "South Delhi",
            guideAvailable: true,
            audioGuideText: "Rising 72.5 meters into the Delhi sky, Qutub Minar stands as a triumphal victory tower of the early Delhi Sultanate. Marvel at the intricate calligraphic bands carved into red sandstone, and don't miss the 4th-century metallurgical miracle standing in the courtyard: the famous Iron Pillar that has resisted rust for over sixteen centuries."
        },
        {
            _id: "65e8a1111111111111111004",
            name: "India Gate",
            description: "A triumphal arch war memorial dedicated to the 84,000 soldiers of the British Indian Army who died in the First World War and Third Anglo-Afghan War.",
            history: "Designed by Sir Edwin Lutyens and founded by the Duke of Connaught in 1921. Completed in 1931 as part of the grand imperial layout of New Delhi. In 1971, following the Indo-Pakistan War, the Amar Jawan Jyoti (Flame of the Immortal Soldier) was inaugurated under the arch.",
            location: {
                address: "Kartavya Path, India Gate",
                city: "Delhi",
                state: "Delhi",
                country: "India",
                lat: 28.6129,
                lng: 77.2295
            },
            images: [
                "https://images.unsplash.com/photo-1597042034823-380d32c0dff8?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "42-meter high triumphal arch built of pale red and yellow sandstone from Bharatpur. Reminiscent of the Arc de Triomphe in Paris, standing at the eastern end of the ceremonial Kartavya Path boulevard.",
            culturalImportance: "National focal point of remembrance and evening civic life. Families and foreign tourists gather here around the lush lawns, reflecting pools, and illuminated monuments.",
            importantEvents: [
                "1921: Foundation stone laid by the Duke of Connaught",
                "1931: Formally inaugurated by Viceroy Lord Irwin",
                "1972: Amar Jawan Jyoti eternal flame instituted",
                "2022: Surrounding Rajpath renovated into Kartavya Path"
            ],
            interestingFacts: [
                "More than 13,300 individual soldiers' names are etched onto the surfaces of the stone monument.",
                "Designed intentionally with no religious symbols, ensuring it honours all fallen soldiers equally regardless of faith.",
                "Surrounded by children playing, boat rentals, street food vendors, and vibrant evening lighting."
            ],
            category: "monument",
            establishedYear: 1931,
            avgVisitDurationMins: 60,
            area: "Central Delhi",
            guideAvailable: true,
            audioGuideText: "India Gate is both a solemn war memorial and the vibrant social pulse of New Delhi. Designed by Sir Edwin Lutyens, this 42-meter triumphal arch commemorates fallen soldiers across global battlefields. Come during dusk to see the sandstone illuminated against the evening sky while savoring authentic Delhi street delights."
        },
        {
            _id: "65e8a1111111111111111005",
            name: "Humayun's Tomb",
            description: "The magnificent 16th-century garden-tomb of Mughal Emperor Humayun, celebrated as the primary architectural inspiration for the Taj Mahal.",
            history: "Commissioned in 1565 by Humayun's senior widow, Empress Bega Begum, nine years after his death. Built by Persian architect Mirak Mirza Ghiyas. It was the first substantial example of Mughal architecture in India and the first garden tomb on the subcontinent.",
            location: {
                address: "Mathura Road, Nizamuddin East",
                city: "Delhi",
                state: "Delhi",
                country: "India",
                lat: 28.5933,
                lng: 77.2507
            },
            images: [
                "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1592635196078-9fe3d54f2377?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Red sandstone accented with white marble, positioned in the center of a Persian Charbagh (four-fold quadrilateral garden) with water channels symbolizing the gardens of Paradise.",
            culturalImportance: "A UNESCO World Heritage Site since 1993, representing the earliest synthesis of Persian geometry and Indian stonework that defined subsequent Mughal masterpieces.",
            importantEvents: [
                "1565: Construction initiated by Empress Bega Begum",
                "1572: Tomb complex completed",
                "1857: Refuge for Emperor Bahadur Shah Zafar before capture",
                "1993: UNESCO World Heritage status"
            ],
            interestingFacts: [
                "Served as the direct architectural blueprint that Shah Jahan referenced when constructing the Taj Mahal sixty years later.",
                "Houses over 150 graves of the Mughal dynasty, earning it the moniker 'Dormitory of the Mughals'.",
                "Underwent an extensive 15-year restoration by the Aga Khan Trust for Culture, restoring flowing water to all fountains."
            ],
            category: "monument",
            establishedYear: 1572,
            avgVisitDurationMins: 90,
            area: "Central Delhi",
            guideAvailable: true,
            audioGuideText: "Humayun's Tomb was the revolutionary precursor to the Taj Mahal. Commissioned by Bega Begum and designed by Persian architect Mirak Mirza Ghiyas, it introduced the iconic Charbagh paradise garden to India. Walk along the symmetrical water channels and observe how the high central dome creates a serene contrast with the red sandstone plinth."
        },
        {
            _id: "65e8a1111111111111111006",
            name: "Amer Fort",
            description: "A breathtaking hilltop fort and palace overlooking Maota Lake, famous for its artistic Hindu-Rajput elements and glittering Sheesh Mahal mirror palace.",
            history: "Originally built by Raja Man Singh I in 1592 and later expanded by Mirza Raja Jai Singh and Sawai Jai Singh II. Amer was the historic seat of the Kachhwaha Rajputs before the royal court moved down to Jaipur city in 1727.",
            location: {
                address: "Devisinghpura, Amer",
                city: "Jaipur",
                state: "Rajasthan",
                country: "India",
                lat: 26.9855,
                lng: 75.8513
            },
            images: [
                "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Constructed of red sandstone and marble, layout includes four courtyards, the Diwan-i-Aam, the Ganesh Pol entrance, Sukh Niwas with natural water-cooling, and the Sheesh Mahal (Hall of Mirrors).",
            culturalImportance: "Inscribed in 2013 as part of the UNESCO World Heritage group 'Hill Forts of Rajasthan'. It represents the pinnacle of Rajput defensive fortress and royal luxury.",
            importantEvents: [
                "1592: Construction begun by Raja Man Singh I",
                "1630s: Sheesh Mahal and Ganesh Pol added",
                "1727: Capital shifted to newly founded Jaipur",
                "2013: UNESCO World Heritage inscription"
            ],
            interestingFacts: [
                "The Sheesh Mahal is so intricately decorated with concave Belgian mirrors that lighting a single candle can illuminate the entire hall like a star-filled sky.",
                "Features an underground secret tunnel connecting Amer Fort to the higher defense outpost of Jaigarh Fort, used for royal escapes.",
                "The palace water cooling system channeled breezes through sheets of running water scented with rose petals."
            ],
            category: "fort",
            establishedYear: 1592,
            avgVisitDurationMins: 150,
            area: "Amer",
            guideAvailable: true,
            audioGuideText: "Perched high above Maota Lake, Amer Fort is the crowning jewel of Rajasthani royalty. Ascend through the Sun Gate into Jaleb Chowk, admire the hand-painted frescoes of Ganesh Pol, and step inside the world-famous Sheesh Mahal, where thousands of convex mirrors reflect candlelight like a celestial galaxy."
        },
        {
            _id: "65e8a1111111111111111007",
            name: "Hawa Mahal",
            description: "The 'Palace of Winds', an extraordinary 5-storey pink sandstone facade featuring 953 honeycombed jharokhas built for royal women to observe city life.",
            history: "Built in 1799 by Maharaja Sawai Pratap Singh and designed by Lal Chand Ustad. It was constructed as an extension of the City Palace to enable women of the royal household to witness daily street celebrations and royal processions without breaking strict pardah customs.",
            location: {
                address: "Hawa Mahal Rd, Badi Choupad",
                city: "Jaipur",
                state: "Rajasthan",
                country: "India",
                lat: 26.9239,
                lng: 75.8267
            },
            images: [
                "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Unique 5-storey pyramid shaped facade resembling Lord Krishna's crown, constructed from red and pink sandstone with 953 small latticed windows with tiny balconies and arched roofs.",
            culturalImportance: "The universal visual emblem of Jaipur, the 'Pink City'. Demonstrates remarkable vernacular climate engineering and Rajput-Islamic stylistic fusion.",
            importantEvents: [
                "1799: Constructed under Maharaja Sawai Pratap Singh",
                "1876: Painted terracotta pink in honor of Prince Albert's visit",
                "2006: Comprehensive restoration of the stone lattice windows"
            ],
            interestingFacts: [
                "Designed based on the Venturi wind effect: breeze passes through narrow window openings creating cool air streams, naturally air-conditioning the palace during scorching desert summers.",
                "Has no foundation: it stands directly on the ground with a slope of 87 degrees, yet has remained completely stable for over 220 years.",
                "There are no staircases inside; ramps were built instead so royal palanquins could be carried smoothly between floors."
            ],
            category: "palace",
            establishedYear: 1799,
            avgVisitDurationMins: 60,
            area: "Pink City",
            guideAvailable: true,
            audioGuideText: "Welcome to Hawa Mahal, the iconic Palace of Winds. Built in 1799 by Maharaja Sawai Pratap Singh, its five-storey honeycomb exterior features 953 delicately carved latticework casements. These allowed royal ladies in seclusion to observe the bustling bazaar below while enjoying natural breezes through the desert heat."
        },
        {
            _id: "65e8a1111111111111111008",
            name: "City Palace Jaipur",
            description: "The grand royal residence in the center of Jaipur, showcasing a vast complex of courtyards, gardens, and museums preserving Rajasthani royal heritage.",
            history: "Founded in 1727 by Maharaja Sawai Jai Singh II when he planned the new city of Jaipur. Successive rulers added structures right up into the 20th century. A portion remains the private home of the former Maharaja's family, while the rest forms the Maharaja Sawai Man Singh II Museum.",
            location: {
                address: "Tulsi Marg, Gangori Bazaar, J.D.A. Market",
                city: "Jaipur",
                state: "Rajasthan",
                country: "India",
                lat: 26.9258,
                lng: 75.8237
            },
            images: [
                "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Harmonious blend of Rajasthani, Mughal, and European architectural elements. Features the Chandra Mahal, Mubarak Mahal, Pritam Niwas Chowk with its 4 seasonal peacock gates, and the Diwan-i-Khas.",
            culturalImportance: "The epicenter of Jaipur's planned city design and living royal heritage, holding one of India's richest collections of royal robes, miniature paintings, and antique weapons.",
            importantEvents: [
                "1727: Construction initiated by Maharaja Sawai Jai Singh II",
                "1902: Giant silver urns brought to King Edward VII's coronation",
                "1959: Museum opened to the public by Maharaja Sawai Man Singh II"
            ],
            interestingFacts: [
                "Houses the two largest sterling silver vessels in the world (Gangajalis), each holding 4,000 liters of sacred Ganges water, recorded in the Guinness Book of World Records.",
                "The Pritam Niwas Chowk features four gates representing the four seasons: the famous Peacock Gate for Autumn, Lotus Gate for Summer, Rose Gate for Winter, and Green Gate for Spring."
            ],
            category: "palace",
            establishedYear: 1729,
            avgVisitDurationMins: 120,
            area: "Pink City",
            guideAvailable: true,
            audioGuideText: "Enter the regal heart of Jaipur at the City Palace. Founded by Sawai Jai Singh II, this sprawling compound still houses the royal family in the seven-storey Chandra Mahal. Admire the breathtaking peacock gates of Pritam Niwas Chowk and inspect the world's largest silver urns in the marble Diwan-i-Khas."
        },
        {
            _id: "65e8a1111111111111111009",
            name: "Jantar Mantar Jaipur",
            description: "An extraordinary 18th-century astronomical observatory featuring 19 monumental stone architectural instruments, including the world's largest sundial.",
            history: "Completed in 1734 by the astronomer-king Maharaja Sawai Jai Singh II. Inspired by Islamic and Hindu astronomical texts, he built five such observatories across northern India, with the Jaipur site being the largest and best preserved.",
            location: {
                address: "Gangori Bazaar, J.D.A. Market",
                city: "Jaipur",
                state: "Rajasthan",
                country: "India",
                lat: 26.9248,
                lng: 75.8246
            },
            images: [
                "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Giant geometric stone and brass instruments built with local stone and marble, calculated to measure local time, track celestial bodies, and predict eclipses.",
            culturalImportance: "UNESCO World Heritage Site since 2010. Celebrated as an incredible meeting point of scientific astronomy, architecture, and religious calculation in pre-modern Asia.",
            importantEvents: [
                "1734: Observatory completed by Jai Singh II",
                "1901: Comprehensive restoration by Major Arthur Garrett",
                "2010: Designated a UNESCO World Heritage Site"
            ],
            interestingFacts: [
                "The Vrihat Samrat Yantra is a 27-meter tall sundial capable of calculating local solar time with an astonishing precision of within two seconds.",
                "The instruments allow naked-eye observation of astronomical positions, designed on a massive scale to eliminate measuring errors found in small brass instruments."
            ],
            category: "archaeological-site",
            establishedYear: 1734,
            avgVisitDurationMins: 60,
            area: "Pink City",
            guideAvailable: true,
            audioGuideText: "Jantar Mantar is a masterclass in medieval astronomy. Built by the scholar-king Sawai Jai Singh II, these massive stone sculptures are functional scientific instruments. Marvel at the giant Samrat Yantra sundial whose shadow moves steadily at one millimeter per second, measuring local Jaipur time with 2-second accuracy."
        },
        {
            _id: "65e8a1111111111111111010",
            name: "Nahargarh Fort",
            description: "A defensive fortress perched along the rugged Aravalli ridge, offering panoramic vistas across Jaipur and housing the royal Madhavendra Bhawan retreat.",
            history: "Built in 1734 by Maharaja Sawai Jai Singh II to fortify Jaipur's northern frontier. Extended in 1868 and again in 1880 by Maharaja Sawai Madho Singh, who built suites for his nine queens.",
            location: {
                address: "Krishna Nagar, Brahampuri",
                city: "Jaipur",
                state: "Rajasthan",
                country: "India",
                lat: 26.9373,
                lng: 75.8157
            },
            images: [
                "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80"
            ],
            architecture: "Robust stone defensive ramparts snaking along the hilltops. The Madhavendra Bhawan features nine identical two-storey apartments interconnected by corridors, adorned with delicate frescoes.",
            culturalImportance: "Forms part of Jaipur's historic three-point defense network alongside Amer Fort and Jaigarh Fort. Famous for spectacular sunset views.",
            importantEvents: [
                "1734: Constructed as a hilltop stronghold",
                "1857: European residents sheltered here safely during the uprising",
                "1880: Madhavendra Bhawan palace constructed"
            ],
            interestingFacts: [
                "According to local folklore, the fort was named after Prince Nahar Singh Bhomia, whose restless spirit delayed construction until a shrine was erected in his honor.",
                "The Maharaja's nine queens each had identical suites, and corridors were designed so he could visit any queen without the others knowing."
            ],
            category: "fort",
            establishedYear: 1734,
            avgVisitDurationMins: 90,
            area: "Aravalli Hills",
            guideAvailable: true,
            audioGuideText: "Guarding Jaipur from the crest of the Aravalli hills, Nahargarh Fort offers the most spectacular panoramic views over the Pink City. Explore Madhavendra Bhawan, where nine mirrored suites housed the royal queens, and take in the cool mountain breeze as the city lights illuminate below."
        }
    ];

    const users = [
        {
            _id: "65e8a1111111111111112001",
            firstName: "Admin",
            lastName: "Coordinator",
            emailId: "admin@tourismguide.com",
            password: adminPassword,
            role: "admin",
            country: "India",
            languages: ["English", "Hindi"],
            bio: "Tourism Guide Planner Platform Administrator.",
            profilePhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
        },
        {
            _id: "65e8a1111111111111112002",
            firstName: "Rajesh",
            lastName: "Sharma",
            emailId: "rajesh.guide@tourismguide.com",
            password: guidePassword,
            role: "guide",
            country: "India",
            languages: ["English", "Hindi", "French"],
            bio: "Certified Delhi tour guide with 8 years of experience showcasing historical monuments to foreign tourists. Passionate about Mughal court history and architectural storytelling.",
            profilePhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
            guideProfile: {
                experience: 8,
                hourlyRate: 25,
                rating: 4.9,
                reviewCount: 38,
                placesCovered: [
                    "65e8a1111111111111111002",
                    "65e8a1111111111111111003",
                    "65e8a1111111111111111004",
                    "65e8a1111111111111111005"
                ],
                availability: true
            }
        },
        {
            _id: "65e8a1111111111111112003",
            firstName: "Ananya",
            lastName: "Rathore",
            emailId: "ananya.guide@tourismguide.com",
            password: guidePassword,
            role: "guide",
            country: "India",
            languages: ["English", "Hindi", "German", "Spanish"],
            bio: "Jaipur native and royal heritage specialist with a Master's degree in Medieval Indian History. I specialize in Rajput palaces, astronomy at Jantar Mantar, and local artisan crafts.",
            profilePhoto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
            guideProfile: {
                experience: 6,
                hourlyRate: 30,
                rating: 4.85,
                reviewCount: 42,
                placesCovered: [
                    "65e8a1111111111111111006",
                    "65e8a1111111111111111007",
                    "65e8a1111111111111111008",
                    "65e8a1111111111111111009",
                    "65e8a1111111111111111010"
                ],
                availability: true
            }
        },
        {
            _id: "65e8a1111111111111112004",
            firstName: "Mohammed",
            lastName: "Farooq",
            emailId: "mohammed.guide@tourismguide.com",
            password: guidePassword,
            role: "guide",
            country: "India",
            languages: ["English", "Hindi", "Arabic", "Urdu"],
            bio: "Government-approved guide in Agra with 10 years of experience at the Taj Mahal and Agra Fort. Former archaeology research assistant.",
            profilePhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
            guideProfile: {
                experience: 10,
                hourlyRate: 28,
                rating: 4.95,
                reviewCount: 64,
                placesCovered: [
                    "65e8a1111111111111111001",
                    "65e8a1111111111111111002"
                ],
                availability: true
            }
        },
        {
            _id: "65e8a1111111111111112005",
            firstName: "Priya",
            lastName: "Sen",
            emailId: "priya.guide@tourismguide.com",
            password: guidePassword,
            role: "guide",
            country: "India",
            languages: ["English", "Japanese", "Hindi"],
            bio: "Fluent Japanese & English heritage guide. I bring warmth, cultural comparisons, photography assistance, and safe travel support for solo female travelers.",
            profilePhoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
            guideProfile: {
                experience: 5,
                hourlyRate: 35,
                rating: 4.9,
                reviewCount: 29,
                placesCovered: [
                    "65e8a1111111111111111001",
                    "65e8a1111111111111111004",
                    "65e8a1111111111111111006"
                ],
                availability: true
            }
        },
        {
            _id: "65e8a1111111111111112006",
            firstName: "Sarah",
            lastName: "Jenkins",
            emailId: "sarah.jenkins@example.com",
            password: defaultPassword,
            role: "tourist",
            country: "United Kingdom",
            languages: ["English", "French"],
            bio: "History enthusiast from London visiting the Golden Triangle of India for the first time.",
            profilePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80"
        },
        {
            _id: "65e8a1111111111111112007",
            firstName: "Lucas",
            lastName: "Dupont",
            emailId: "lucas.dupont@example.com",
            password: defaultPassword,
            role: "tourist",
            country: "France",
            languages: ["French", "English"],
            bio: "Travel photographer and architectural writer based in Lyon.",
            profilePhoto: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80"
        }
    ];

    const bookings = [
        {
            _id: "65e8a1111111111111113001",
            tourist: "65e8a1111111111111112006",
            guide: "65e8a1111111111111112002",
            historicalPlace: "65e8a1111111111111111002",
            bookingDate: "2026-11-20T10:00:00.000Z",
            startTime: "10:00 AM",
            endTime: "01:00 PM",
            message: "We would love an in-depth walkthrough of the Diwan-i-Khas and Mughal court history.",
            status: "completed"
        },
        {
            _id: "65e8a1111111111111113002",
            tourist: "65e8a1111111111111112006",
            guide: "65e8a1111111111111112003",
            historicalPlace: "65e8a1111111111111111006",
            bookingDate: "2026-11-25T09:30:00.000Z",
            startTime: "09:30 AM",
            endTime: "12:30 PM",
            message: "Excited to see the Sheesh Mahal and hear about the Rajput queens.",
            status: "accepted"
        },
        {
            _id: "65e8a1111111111111113003",
            tourist: "65e8a1111111111111112007",
            guide: "65e8a1111111111111112004",
            historicalPlace: "65e8a1111111111111111001",
            bookingDate: "2026-11-28T06:00:00.000Z",
            startTime: "06:00 AM",
            endTime: "09:00 AM",
            message: "Sunrise photography tour at the Taj Mahal. Looking for the best lighting angles.",
            status: "pending"
        }
    ];

    const reviews = [
        {
            _id: "65e8a1111111111111114001",
            tourist: "65e8a1111111111111112006",
            guide: "65e8a1111111111111112002",
            booking: "65e8a1111111111111113001",
            rating: 5,
            comment: "Rajesh made our visit to Red Fort unforgettable! His storytelling brought the Mughal era to life. He pointed out architectural details we never would have noticed on our own and helped us avoid long ticket queues."
        }
    ];

    const stories = [
        {
            _id: "65e8a1111111111111115001",
            tourist: "65e8a1111111111111112006",
            historicalPlace: "65e8a1111111111111111001",
            placeName: "Taj Mahal",
            title: "Sunrise Magic in Agra",
            imageUrl: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
            caption: "Arriving before dawn is worth every second. Watching the white marble change from soft pink to glowing amber as the morning sun hit the dome was an unforgettable moment in my life.",
            travelTip: "Buy tickets online 2 days in advance. Enter via East Gate for shorter early-morning security lines.",
            likes: 24
        },
        {
            _id: "65e8a1111111111111115002",
            tourist: "65e8a1111111111111112007",
            historicalPlace: "65e8a1111111111111111007",
            placeName: "Hawa Mahal",
            title: "The Wind Palace From The Wind View Cafe",
            imageUrl: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
            caption: "The symmetry and honeycomb windows of Hawa Mahal are a photographer's dream. Found a cozy rooftop cafe directly across the street for this breathtaking angle.",
            travelTip: "Morning light between 8:30 AM and 10:30 AM illuminates the pink facade perfectly without heavy harsh shadows.",
            likes: 19
        }
    ];

    return { places, users, bookings, reviews, stories };
}

module.exports = {
    getSeedData
};
