import "dotenv/config";
import { db } from "../src/firebase.js";
import { collection, addDoc, getDocs, deleteDoc, doc } from "firebase/firestore/lite";
import { signInAdmin } from "./admin-auth.js";

// Warning: this wipes the projects, publications, skills and work collections first,
// including everything written in /admin. Pages and site settings are left alone.
//
//   ADMIN_EMAIL=… ADMIN_PASSWORD=… node scripts/seed.js --wipe
if (!process.argv.includes("--wipe")) {
  console.error("This deletes every project, publication, skill and work entry and writes the defaults back.");
  console.error("Run it again with --wipe if that's really what you want.");
  process.exit(1);
}

const projects = [
  { title: "social data", slug: "social-data", published: true, text: "I led the development of an open source app and open data for a variety of social datasets in the US.", image: "https://jareds-file-sharing.s3.amazonaws.com/social-data.png", link: "https://share.streamlit.io/arup-group/social-data/run.py", github: "https://github.com/arup-group/social-data", order: 1 },
  { title: "deal or no deal", slug: "deal-or-no-deal", published: true, text: "I watched over 100 episodes of Deal or No Deal to conduct this analysis of the greatest game show of all time.", image: "https://jareds-file-sharing.s3.amazonaws.com/dond-interface.png", link: "https://share.streamlit.io/jstock29/dealnodeal/main/app.py", github: "https://github.com/jstock29/dealnodeal", order: 2 },
  { title: "processing playground", slug: "processing-playground", published: true, text: "A little AI-made tool to view, edit, and export p5.js animations.", image: "https://jareds-file-sharing.s3.us-east-1.amazonaws.com/processing-playground.jpeg", link: "https://processing-playground.web.app", github: "https://github.com/jstock29/processing-playground", order: 3 },
  { title: "teetum.com", slug: "teetum-com", published: true, text: "I made a website for my friend's birthday as joke. You won't get the jokes.", image: "https://jareds-file-sharing.s3.amazonaws.com/teetum.png", link: "https://teetum.com/", github: "https://github.com/jstock29/teetum-dot-com", order: 4 },
  { title: "bigballsannie.com", slug: "bigballsannie-com", published: true, text: "I made yet another joke website for my friend's birthday, only even weirder somehow.", image: "https://jareds-file-sharing.s3.amazonaws.com/bba.png", link: "https://bigballsannie.com/", github: "https://github.com/jstock29/bigballsannie-dot-com", order: 5 },
];

const publications = [
  { title: "i figured out how deal or no deal works (kind of)", text: "Towards Data Science", image: "https://jareds-file-sharing.s3.amazonaws.com/tds.png", link: "https://towardsdatascience.com/i-figured-out-how-deal-or-no-deal-works-kind-of-875e63a8cef6", order: 1 },
  { title: "an open source approach to preventing evictions", text: "Arup Digital News | Medium", image: "https://jareds-file-sharing.s3.amazonaws.com/arup-digital.png", link: "https://medium.com/arup-digital-news/an-open-source-approach-to-preventing-evictions-5ed4ad5daea6", order: 2 },
];

const work = [
  { text: "Software Engineer @ Arup", date: "2019 – 2022", color: "blue", order: 1 },
  { text: "Senior Software Engineer @ Arup", date: "2022 – 2024", color: "blue", order: 2 },
  { text: "teetum.com", date: "2021", color: "gold", order: 3 },
  { text: "bigballsannie.com", date: "2022", color: "gold", order: 4 },
  { text: "processing-playground", date: "2024", color: "gold", order: 5 },
];

const skills = [
  { label: "Python", color: "primary", type: "languages" },
  { label: "Pandas", color: "secondary", type: "frameworks_tools" },
  { label: "Streamlit", color: "secondary", type: "frameworks_tools" },
  { label: "Data Analysis", color: "default", type: "skills" },
  { label: "Data Science", color: "default", type: "skills" },
  { label: "Machine Learning", color: "default", type: "skills" },
  { label: "Genetic Algorithms", color: "default", type: "skills" },
  { label: "Javascript", color: "primary", type: "languages" },
  { label: "Typescript", color: "primary", type: "languages" },
  { label: "HTML", color: "primary", type: "languages" },
  { label: "CSS", color: "primary", type: "languages" },
  { label: "Sass", color: "primary", type: "languages" },
  { label: "Angular", color: "secondary", type: "frameworks_tools" },
  { label: "NGRX", color: "secondary", type: "frameworks_tools" },
  { label: "React", color: "secondary", type: "frameworks_tools" },
  { label: "Node.js", color: "secondary", type: "frameworks_tools" },
  { label: "SQL", color: "primary", type: "languages" },
  { label: "PostgreSQL", color: "secondary", type: "frameworks_tools" },
  { label: "Devops", color: "default", type: "skills" },
  { label: "Git", color: "secondary", type: "frameworks_tools" },
  { label: "Docker", color: "secondary", type: "frameworks_tools" },
  { label: "Serverless", color: "secondary", type: "frameworks_tools" },
  { label: "JSON", color: "secondary", type: "frameworks_tools" },
  { label: "Amazon Web Services", color: "secondary", type: "frameworks_tools" },
  { label: "Google Cloud Platform", color: "secondary", type: "frameworks_tools" },
  { label: "Websockets", color: "default", type: "skills" },
  { label: "Parallel Programming", color: "default", type: "skills" },
  { label: "Linux", color: "default", type: "skills" },
  { label: "Agile", color: "default", type: "skills" },
  { label: "Solution Architecture", color: "default", type: "skills" },
  { label: "Responsive Design", color: "default", type: "skills" },
  { label: "Bash", color: "primary", type: "languages" },
  { label: "MongoDB", color: "secondary", type: "frameworks_tools" },
  { label: "Terraform", color: "secondary", type: "frameworks_tools" },
  { label: "Kubernetes", color: "secondary", type: "frameworks_tools" },
  { label: "Cloud Architecture", color: "default", type: "skills" },
  { label: "Unit Testing", color: "default", type: "skills" },
];

async function clearCollection(colName) {
  const snapshot = await getDocs(collection(db, colName));
  for (const docSnapshot of snapshot.docs) {
    await deleteDoc(doc(db, colName, docSnapshot.id));
  }
  console.log(`Cleared ${colName}`);
}

async function seed() {
  try {
    await signInAdmin();
    await clearCollection("projects");
    await clearCollection("publications");
    await clearCollection("skills");
    await clearCollection("work");

    for (const p of projects) await addDoc(collection(db, "projects"), p);
    for (const p of publications) await addDoc(collection(db, "publications"), p);
    for (const s of skills) await addDoc(collection(db, "skills"), s);
    for (const w of work) await addDoc(collection(db, "work"), w);
    console.log("Seeding complete");
  } catch (e) {
    console.error("Error seeding: ", e);
  }
}

seed();
