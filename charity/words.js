/* words.js: the five charities, what their money does, and what to say at each time of year.
 *
 * The time of year is read off the beach's own clock (the sundial, sundial:2). Its fifth digit is the season, pscale 5: 1 January to
 * March, 2 April to June, 3 July to September, 4 October to December. Its sixth is the month in that season, pscale 4. The words for a
 * charity stand at the season's digit; where a month has words of its own they stand at both digits together, so December is 43.
 *
 * Every figure is the charity's own, checked on 24 December 2026, with where it came from in `from`. What an amount pays for is quoted
 * from the charity's own appeal, never worked out here. No logo is used, and no red cross or crescent is ever drawn: the emblem is
 * protected by law (Geneva Conventions Act 1957, section 6). */
(function (root) {
  'use strict';
  const REG = 'https://register-of-charities.charitycommission.gov.uk/en/charity-search/-/charity-details/';
  const JG = (id) => 'https://link.justgiving.com/v1/charity/donate/charityId/' + id;

  root.CHARITIES = [
    { id: 'salvation-army', site: 'https://www.salvationarmy.org.uk', tab: 'Salvation Army', the: 'The Salvation Army', mid: 'The Salvation Army', link: 'Salvation Army', full: 'The Salvation Army (registered charity 214779, and SC009359 in Scotland)', pay: JG(18963), register: REG + '214779',
      gives: { 43: [[15, 'gifts', 'Groceries and presents for a family'], [45, 'dinner', 'Christmas dinner and company for six older people'], [63, 'mugs', 'One-to-one support for four people who are homeless']],
        0: [[12, 'mugs', 'One-to-one support for somebody who is homeless'], [30, 'chair', 'Towards an hour of counselling'], [54, 'hall', 'Towards keeping a centre open for a day']] },
      does: [['74,000', 'Christmas presents, and more, given out across the UK last year'], ['3,000', 'beds a night, or about that, in hostels across the UK and Ireland. They call them Lifehouses'], ['589', 'churches and community centres in the UK, there for anybody who comes in']],
      seasons: {
        43: ['Nobody should have to sit alone at Christmas.', 'This month their halls are giving out food and presents, laying tables for people on their own, and finding beds for people who have none.'],
        1: ['The lights come down. The cold stays.', 'After Christmas come the bills, and the coldest nights of the year. Their doors stay open for a hot meal, help with debt, and a bed.'],
        2: ['Hard times don’t wait for bad weather.', 'The days are longer, and people are still lonely, still in debt and still sleeping out. Their halls are open all year, with a meal and somebody to talk to.'],
        3: ['School’s out, and so are the school dinners.', 'For six weeks there’s no free lunch at school. Many of their halls open through the holidays with breakfast, lunch and something to do.'],
        4: ['The clocks go back, and the nights get long.', 'They’re getting ready for winter: beds for people sleeping out, warm coats, food, and the first presents coming in for Christmas.'] },
      from: [['What £15, £45 and £63 pay for', 'https://www.justgiving.com/campaign/christmas-appeal-2026', 'their Christmas appeal on JustGiving'], ['What £12, £30 and £54 pay for', 'https://www.justgiving.com/charity/salvationarmy', 'their page on JustGiving'], ['More than 74,000 presents', 'https://finwire.io/news/business-news/salvation-army-christmas-appeal-helps-1400-bristol-children', 'BBC News, 11 December 2026'], ['About 3,000 beds a night', 'https://www.salvationarmy.org.uk/news/salvation-army-delivers-comfort-and-joy-christmas', 'The Salvation Army'], ['589 churches and centres', 'https://www.salvationarmy.org.uk/about-us/annual-report-and-accounts', 'its accounts to March 2025'], ['Meals in the school holidays', 'https://www.salvationarmy.org.uk/news/free-meals-and-uniforms-families-across-wales', 'The Salvation Army, July 2026']] },

    { id: 'assist', site: 'https://www.assistsheffield.org.uk', tab: 'Assist', the: 'Assist', mid: 'Assist, in Sheffield', link: 'Assist', full: 'ASSIST Sheffield (registered charity 1154862)', pay: JG(183285), register: REG + '5041842',
      gives: { 0: [[23, 'bus', 'A week’s bus pass for somebody seeking asylum'], [40, 'purse', 'A week’s money for somebody left with nothing'], [103, 'both', 'Two weeks’ money and a week’s bus pass']] },
      does: [['112', 'people helped in a year, from 33 countries'], ['86', 'of them given somewhere to live, in 13 houses and a few spare rooms'], ['131', 'volunteers, working beside 8 paid staff']],
      seasons: {
        43: ['Refused asylum, with nowhere to go at Christmas.', 'When a claim is turned down, most people lose the room they were given, and they can’t claim benefits. In Sheffield, Assist finds them somewhere to live, some money each week, and somebody on their side.'],
        1: ['The coldest nights are still to come.', 'Assist has 46 beds in 13 ordinary Sheffield houses, for people who have been refused asylum and have nowhere else. This is when a front door matters most.'],
        2: ['A bus pass is a doctor, a solicitor and a friend.', 'Sheffield is all hills. Without a bus pass, it’s a long walk to anybody who can help you. Assist buys the passes, and finds people a room and some money each week.'],
        3: ['Nobody gets a summer off from waiting.', 'Putting together a fresh claim takes time, and you aren’t allowed to work while you do it. Assist stays with people through it, with a room, some money each week and a caseworker.'],
        4: ['A key, a light on, a door that shuts.', 'The nights are drawing in. Assist gives people who have been refused asylum a home to go back to, in an ordinary Sheffield street.'] },
      from: [['What £23, £40 and £103 pay for', 'https://www.justgiving.com/charity/assist', 'their page on JustGiving'], ['112 people, 33 countries, 86 housed, 13 houses, 46 beds, 131 volunteers', 'https://opencharities.uk/ew/1154862/files/2025-03-31-accounts.md', 'its accounts for the year to March 2025']] },

    { id: 'red-cross', site: 'https://www.redcross.org.uk', tab: 'Red Cross', the: 'the British Red Cross', mid: 'the British Red Cross', link: 'Red Cross', full: 'the British Red Cross (registered charity 220949, and SC037738 in Scotland), part of the Red Cross and Red Crescent Movement', pay: JG(11033), register: REG + '220949',
      gives: { 0: [[12, 'wash', 'A wash kit for a refugee, or somebody seeking asylum here'], [20, 'baby', 'What a newborn needs, for a parent who lost everything in a flood'], [50, 'flood', 'Help for a family in Nigeria to get ready for a flood']] },
      does: [['4', 'emergencies answered every day in the UK, on average'], ['1.4 million', 'people given life-saving help around the world in 2025'], ['4.3 million', 'people helped to get ready for the next one before it comes']],
      seasons: {
        43: ['Floods and fires don’t stop for Christmas.', 'Their teams in the UK are on call day and night. They bring food, dry clothes, somewhere to sleep and somebody to talk to.'],
        1: ['When the river comes into the kitchen.', 'Winter is the season for floods. Their teams find people somewhere dry, bring what’s needed for the night, and stay to help with what comes next.'],
        2: ['Be ready before you’re needed.', 'Quieter months are for getting ready: training volunteers, teaching first aid and helping places prepare, so that when the call comes somebody can go.'],
        3: ['Too much heat, too much water, too little warning.', 'Heatwaves, wildfires and storms come with less and less notice. In 2025 the British Red Cross helped more than four million people get ready for the next one.'],
        4: ['Storms have names. So do the people they hit.', 'Autumn brings the first big ones. Their teams find people somewhere safe for the night, and stay until they know where they’re going next.'] },
      from: [['What £12 and £50 pay for', 'https://www.justgiving.com/charity/redcross', 'their page on JustGiving'], ['What £20 pays for', 'https://donate.redcross.org.uk/appeal/uk-crisis-appeal', 'their UK appeal'], ['Four a day, 1.4 million and 4.3 million', 'https://www.redcross.org.uk/about-us', 'the British Red Cross, for 2025']] },

    { id: 'oxfam', site: 'https://www.oxfam.org.uk', tab: 'Oxfam', the: 'Oxfam', mid: 'Oxfam', link: 'Oxfam', full: 'Oxfam GB (registered charity 202918, and SC039042 in Scotland)', pay: JG(13441), register: REG + '202918',
      gives: { 0: [[10, 'tap', 'Safe water for a family'], [20, 'tank', 'Water in an emergency'], [50, 'tent', 'Shelter for a family']] },
      does: [['8.64 million', 'people helped by Oxfam and its partners last year'], ['7.43 million', 'of them in an emergency'], ['395', 'partner organisations it works through']],
      seasons: {
        43: ['Give something nobody has to wrap.', 'Last year Oxfam and its partners helped 8.64 million people, most of them caught up in an emergency. Safe water, food and shelter come first.'],
        1: ['The news moves on. The need doesn’t.', 'Long after the cameras have gone, Oxfam and its partners are still bringing water, food and shelter, and helping people start again.'],
        2: ['One good harvest can change a year.', 'Oxfam works with farmers on growing more as the weather gets harder, and on getting a fair price for it.'],
        3: ['When the rain doesn’t come.', 'Drought turns fetching water into a day’s work. Oxfam and its partners put in wells, pipes and pumps that run on the sun.'],
        4: ['Poverty isn’t bad luck. It can be undone.', 'Oxfam does two jobs at once. It helps people through today, and it pushes to change the rules that keep them poor.'] },
      from: [['What £10, £20 and £50 pay for', 'https://www.oxfam.org.uk/get-involved/shop-with-us/oxfam-unwrapped/oxfam-unwrapped-stronger-communities/', 'its own list of gifts, Oxfam Unwrapped'], ['8.64 million, 7.43 million and 395', 'https://www.oxfam.org.uk/about-us/plans-reports-and-policies/annual-report-and-accounts/', 'its annual report for 2025/26']] },

    { id: 'wateraid', site: 'https://www.wateraid.org/uk', tab: 'WaterAid', also: ['Were you thinking of Water.org? That’s an American charity. It helps families borrow a little money for a tap or a toilet.', 'https://water.org', 'Water.org’s own page'], the: 'WaterAid', mid: 'WaterAid', link: 'WaterAid', full: 'WaterAid (registered charity 288701, and SC039479 in Scotland)', pay: JG(54697), register: REG + '288701',
      gives: { 0: [[10, 'board', 'A lesson on periods and hygiene for a school class in Bangladesh'], [30, 'basin', 'Somewhere for a family in Mali to wash their hands'], [50, 'pump', 'Training for somebody in Nepal to keep the water running']] },
      does: [['703 million', 'people, nearly one in ten of us, with no clean water close to home'], ['30.7 million', 'people reached with clean water since WaterAid began in 1981'], ['73p', 'of every £1 goes on the work itself. The rest raises the next pound and runs the place']],
      seasons: {
        43: ['Turn on the tap, and think of one that isn’t there.', 'Nearly one person in ten has no clean water close to home. A pump and a few taps can change that for a whole village.'],
        1: ['Start the year with a glass of water.', '703 million people have none that’s clean close to home. WaterAid works with villages, schools and clinics to bring it nearer, and to keep it running.'],
        2: ['Nobody should miss school to fetch water.', 'Where there’s no tap, somebody has to walk, and it’s usually a girl. WaterAid puts taps, toilets and somewhere to wash at schools, so she can stay.'],
        3: ['In the heat, water is everything.', 'Wells run low just when people need them most. WaterAid helps places store water, pipe it, and mend what breaks.'],
        4: ['A pump is as good as the person who can mend it.', 'So WaterAid trains somebody in the village to look after it, and the water keeps coming.'] },
      from: [['What £10, £30 and £50 pay for', 'https://dam-cdn.wi0.orangelogic.com/AssetLink/1nfv1bf416ynwmy57wt56liv102brp7p.pdf', 'its pack for people raising money (PDF)'], ['703 million, one in ten', 'https://www.sharing4good.org/node/56001', 'WaterAid'], ['30.7 million since 1981, and 73p in the pound', 'https://www.lobbyregister.bundestag.de/media/49/2c/867378/WA_Annual_Report_2025-26.pdf', 'its annual report for 2025–26']] }
  ];

  /** What a card costs, in pence, and what a charity gets from Gift Aid. JustGiving: 1.9% and 30p a gift, and 5% of the Gift Aid it
   *  reclaims (justgiving.com/about/pricing). The beach's tickets: Stripe's 1.5% and 20p for a UK card (stripe.com/gb/pricing). */
  root.CARD = { straight: (p) => Math.round(p * 0.019 + 30), ticket: (p) => Math.round(p * 0.015 + 20), giftAid: (p) => Math.round(p * 0.25 * 0.95) };

  /* the chain's paper, and what falls past it, at each time of year */
  root.SEASONS = {
    43: { name: 'December', colours: ['#d8332f', '#f6b52b', '#2f8f5b', '#fff3dc', '#e86a92'], bits: 'snow' },
    1: { name: 'January to March', colours: ['#7f9fd0', '#eef2f6', '#c3b2e2', '#f1d25a', '#86b3ab'], bits: 'rain' },
    2: { name: 'April to June', colours: ['#f49ac1', '#ffffff', '#ffd84d', '#ff7b54', '#8fd3ee'], bits: 'petal' },
    3: { name: 'July to September', colours: ['#ff5a4d', '#ffd23f', '#ffffff', '#ff9e2c', '#3f7fe0'], bits: 'pennant' },
    4: { name: 'October and November', colours: ['#b5451f', '#e2a02b', '#8a466c', '#f6e3c0', '#6d8a44'], bits: 'leaf' }
  };
  /** Where we are on the beach's clock: the year, the season (pscale 5), the month in it (pscale 4), and whose words stand there. */
  root.seasonOf = function (d) {
    const m = d.getMonth(), season = Math.floor(m / 3) + 1, month = m % 3 + 1, both = season * 10 + month;
    return { key: root.SEASONS[both] ? both : season, season, month, at: `${d.getFullYear()}${season}${month}0000` };
  };
})(typeof window !== 'undefined' ? window : globalThis);
