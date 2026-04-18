const testQueries = [
    "play believer on youtube",
    "play flowers on youtube",
    "play shape of you on youtube",
    "play mockingbird in youtube",
    "play believer youtube"
];

testQueries.forEach(text => {
    let query = text.replace("play ", "").replace("on youtube", "").replace("in youtube", "").replace("youtube", "").trim();
    console.log(`Original: "${text}" -> Query: "${query}"`);
});
