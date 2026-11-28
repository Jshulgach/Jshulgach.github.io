import test from 'node:test';
import assert from 'node:assert/strict';
import {newsFromArticle,mentionsJonathan,safeNewsUrl,publicationDate,parsePublications,mergeNewest} from '../lib/updates.mjs';
test('news requires the full name in article content, not navigation',()=>{
 const c={url:'https://engineering.cmu.edu/news/2026/07/15-test.html',outlet:'CMU',title:'Test'};
 assert.equal(newsFromArticle('<nav>Jonathan Shulgach</nav><main><h1>A different person</h1>Jane Smith</main>',c),null);
 assert.equal(mentionsJonathan('Steven Shulgach'),false);
 assert.equal(mentionsJonathan('Jonathan A. Shulgach'),true);
});
test('original date wins over modification and feed dates',()=>{
 const item=newsFromArticle('<main><h1>Research update</h1>Jonathan Shulgach</main><script type="application/ld+json">{"datePublished":"2026-03-01","dateModified":"2026-10-01"}</script>',{url:'https://www.cmu.edu/news/research',outlet:'CMU',date:'2026-11-01'});
 assert.equal(item.date,'2026-03-01');
});
test('reviewed original dates override migrated CMS metadata',()=>{
 const item=newsFromArticle('<main><h1>Research presentation</h1>Jonathan Shulgach</main><script type="application/ld+json">{"datePublished":"2025-06-27"}</script>',{url:'https://www.cmu.edu/mcs/news-events/2025/0303-three-minute-thesis',outlet:'CMU',verifiedDate:'2025-03-03'});
 assert.equal(item.date,'2025-03-03');
});
test('reviewed undated articles still require a matching person',()=>{
 const c={url:'https://www.cmu.edu/swartz-center-for-entrepreneurship/cohort.html',outlet:'CMU',verifiedDate:'2026-06-19'};
 assert.equal(newsFromArticle('<main><h1>Cohort</h1>Jonathan Shulgach</main>',c).date,'2026-06-19');
 assert.equal(newsFromArticle('<main><h1>Cohort</h1>Steven Shulgach</main>',c),null);
});
test('publisher announcements can use an h2 title',()=>{
 const item=newsFromArticle('<main><h2>Cohort announcement</h2>Jonathan Shulgach</main>',{url:'https://www.cmu.edu/cohort',outlet:'CMU',verifiedDate:'2026-06-19'});
 assert.equal(item.title,'Cohort announcement');
});
test('article title wins over a publication masthead and supports Open Graph titles',()=>{
 const c={url:'https://pittsburghstartupnews.substack.com/p/test',outlet:'PSN',verifiedDate:'2025-11-25'};
 assert.equal(newsFromArticle('<h1>Publication masthead</h1><article><h1>Actual story</h1>Jonathan Shulgach</article>',c).title,'Actual story');
 assert.equal(newsFromArticle('<meta content="Actual event" property="og:title"><article>Jonathan Shulgach</article>',c).title,'Actual event');
});
test('rejects future dates and external or credential-bearing news links',()=>{
 assert.equal(publicationDate('2099-01-01'),null);
 for(const url of ['javascript:alert(1)','https://evil.test/','https://name:secret@www.cmu.edu/news','https://www.cmu.edu.evil.test/news','http://www.cmu.edu/news'])assert.equal(safeNewsUrl(url),null);
});
const record=(name,last='Shulgach')=>'<PubmedArticle><MedlineCitation><PMID>123</PMID><Article><ArticleTitle>Test paper</ArticleTitle><Journal><Title>Journal</Title><JournalIssue><PubDate><Year>2026</Year><Month>Mar</Month><Day>28</Day></PubDate></JournalIssue></Journal><AuthorList><Author><ForeName>'+name+'</ForeName><LastName>'+last+'</LastName></Author></AuthorList></Article></MedlineCitation><PubmedData><ArticleIdList><ArticleId IdType="doi">10.1000/test</ArticleId></ArticleIdList></PubmedData></PubmedArticle>';
test('publication author matching rejects initial-only and different people',()=>{
 assert.equal(parsePublications('<PubmedArticleSet>'+record('Jonathan A')+'</PubmedArticleSet>').length,1);
 assert.equal(parsePublications('<PubmedArticleSet>'+record('J')+record('Steven')+record('Jonathan','Other')+'</PubmedArticleSet>').length,0);
});
test('DOI and URL deduplication keeps newer records sorted',()=>{
 const a={date:'2025-01-01',title:'A',doi:'10.1000/TEST',url:'https://pubmed.ncbi.nlm.nih.gov/1/'};
 const b={...a,date:'2026-01-01',doi:'10.1000/test'};
 const merged=mergeNewest([a],[b]);
 assert.equal(merged.length,1);assert.equal(merged[0].date,'2026-01-01');
});

