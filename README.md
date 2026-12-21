# Itus Itaabsii Virtual Lab

Open index.html in a browser or serve this folder as a static site. No build or installation is needed.

The five HTML files contain the editable page content. Keep the navigation in sync across those files. site.css and site.js provide shared styling and interactions. The css, fonts and images folders contain assets from the supplied captures.

Publish the folder with index.html at the web root. Grade 12 links to local practice tests. The location sketch and all images are served locally. The Help page opens an unaddressed email draft. No email is sent automatically.

## Student accounts on this computer

Run Node.js 24 from the project folder with `node student-server.mjs`, or double-click `Start Students.cmd` on Windows. Open [Student accounts](http://127.0.0.1:4178/student.html). Use the same address in a different browser to sign in again. The server listens only on the loopback interface. Opening index.html directly still supports guest practice.

Choose a username and a password of at least 12 characters. Sign out before another student uses the browser. Sessions expire after 12 hours. No email, full name or school details are needed. There is no password recovery service.

Account data is in `%LOCALAPPDATA%\ItusTaabsii\students` on Windows, outside this repository. Back up that folder privately with the server stopped. Do not publish the database. The server keeps password hashes, sessions and graded results. Guest history stays in its original browser. A student must sign in before starting a test for it to count towards the account.

Full tests include unanswered questions in the denominator. Wrong-only retries have separate history entries. Revision recommendations use correct answers divided by attempted questions per topic across the selected results, including retries. A topic below 70% is listed for practice. Mixed tests have no year. Topic groupings in marking.mjs follow original question indices, so update the mappings when editing the banks.

This local practice site ships answers to browsers. It is unsuitable for supervised assessment. Remote access would require a hosted application, HTTPS, secure cookies, a persistent backed-up database and account recovery.

### Paused exams

Sign in before starting. Each answer and review toggle saves a full snapshot to the local student server. Active attempts checkpoint the remaining time every ten seconds. The browser also requests a final save when hiding or leaving the page. If the browser or computer stops abruptly, the latest successful save is used. Use the paper’s back arrow to wait for confirmation before leaving.

Resume from Exam Prep or the student dashboard. Order, choices, locked answers, open reviews and remaining time are restored. Time does not run while paused. Submitted attempts leave the draft list. Guest practice has no account autosave.
