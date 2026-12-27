# The AI register guide: find, classify and govern the AI in your company

There is more AI in your company than your AI register shows. Vendors switch it on in software you license. Your own teams build it in and call it a script, a model or a feature. This guide shows how to find both kinds, classify each use under the EU AI Act, have it attested by the people who run the process, and keep the register current. It is written for compliance, enterprise architecture, AI governance, data protection and internal audit, and the method works with any tool.

[Screen your inventory](/scan/)

If a serious finding is on your desk, go straight to Part 8. If your own teams build tools, begin with the test in Part 2. The checklist is at the end.

This is general engineering guidance and not legal advice. It describes what the EU AI Act sets out; which duty applies to which of your systems is for your counsel to confirm.

## Part 1. Why an AI register

### The duty starts with knowing

The EU AI Act attaches duties to each AI system a company provides or uses. Buying the software does not hand over the responsibility, and building the system yourself can add more. The Act does not ask for an AI register by name. In practice, the register is how a company shows which systems it has, what they are used for and who is responsible.

> For your board paper: we cannot meet a duty for an AI system we do not know about. The register is the control that all other AI controls depend on.

### Two sources of hidden AI

**Bought.** Software changes with every release. An HR suite adds candidate matching, a meeting tool begins to analyse the conversation. The contract, the owner and the entry in the inventory stay the same. Nobody purchased anything, so no review was triggered.

**Built in-house.** A controlling team trains a model on past payments. A plant engineer adds anomaly detection to a maintenance tool. For the team it is a script or a better formula. In law it can be an AI system, and the company that built it can be its provider.

In most cases nobody concealed anything. The team was never asked in words it would recognise.

### What your inventory knows, and what it does not

| Your application inventory usually holds | An AI register also needs |
|---|---|
| Name, vendor, version | Which functions contain AI, and where that is documented |
| Owner and department | Who runs the process the AI influences |
| Cost and contract | What the AI is used for, in one plain sentence |
| Lifecycle status | Whether the function is switched on, and for whom |
| Business capability | Who is affected: applicants, employees, customers, the public |
| Interfaces and hosting | The risk class, with reason and date |

LeanIX, ServiceNow and Archer can hold the column on the right. Somebody still has to find the facts.

### What is at stake

- **Fines.** For breaches of the duties the Act lists for providers and deployers, transparency included, it sets fines of up to EUR 15 million or 3% of worldwide annual turnover. For prohibited practices the ceiling is EUR 35 million or 7%. The higher amount is the cap; for small and medium-sized companies it is the lower one.
- **Stalled deals.** Enterprise customers ask which AI is in the product. An answer without evidence comes back with more questions.
- **Audit findings.** An auditor asks for one entry and its proof. "We assume" becomes a finding.
- **Trust at work.** A works council that discovers an AI function by itself will question your next statement too.

### Why a survey is not enough

A spreadsheet that asks every department "Do you use AI?" wants people to declare something they often cannot recognise, and a "yes" or "no" is no evidence. Use a survey to find applications that are missing from the inventory. For the rest, start from what vendors document, and ask owners about their work instead of about AI.

## Part 2. What the EU AI Act asks of a company that uses AI

### What counts as an AI system

The Act looks at how a system works, not at what it is called or whether it was bought or built. In plain words, an AI system is software that works out from its input how to produce predictions, content, recommendations or decisions, with some degree of autonomy. It may go on learning while it is in use, but it does not have to.

Two objections you will hear: "It does not learn any more" and "A person still decides". Continued learning is not a condition, and human decisions matter for the risk class and for oversight, not for the definition.

### Is our own tool an AI system?

This test is for the team that built the tool. It gives orientation; the final word on a borderline case belongs to counsel.

1. **What goes in, and what comes out?** Write down one real input and one real output. If the output is a prediction, a score, a ranking, a category, a recommendation, a decision or generated content, go on.
2. **Where does the logic come from?** If people wrote every rule and you could print them all on paper, it is probably conventional software. If weights, categories or patterns were derived from data, it is probably an AI system.
3. **Does it draw conclusions from encoded expert knowledge?** Some such systems are AI systems without any training data. Treat them as a candidate.
4. **Does it contain someone else's model?** A tool that calls a language model, a speech service or image recognition is a candidate, however small your own part is.
5. **What does the output influence?** Name the person, process or machine that acts on it. This leads directly to the risk class.

If question 2, 3 or 4 points to AI, enter the tool in the register as a candidate and classify it. A wrongly recorded calculator costs you one line.

For orientation, based on the European Commission's guidelines on the definition (not binding) and on typical business tools:

| Usually an AI system | Usually not an AI system |
|---|---|
| A model trained on past cases that scores new customers, applicants or suppliers | A sorting or filter query in a database |
| Fraud or spam detection trained on labelled examples | A spreadsheet with formulas that people wrote |
| Anomaly detection that learned normal behaviour from sensor data | An alarm that fires above a fixed limit |
| Demand prediction with a trained machine learning model | A forecast that simply repeats last week's average |
| An assistant built on a language model | A form with fixed answers and fixed branches |
| Image recognition | A dashboard that shows totals and trends |

**The grey zone.** The guidelines leave out very simple prediction methods and some uses of machine learning or regression that only speed up established optimisation methods. So not every use of machine learning is an AI system in law, but a team should not claim that for itself. If a simple model scores or ranks people, record it and let counsel decide. Keep the decision and its reason even when the answer is "not an AI system".

### Your role: user, developer or both

The law calls the company that uses an AI system under its authority the **deployer**. The company that develops one, or has it developed, and places it on the market or puts it into service under its own name or trademark is the **provider**. Putting into service includes first use for the company's own purposes, so a tool that was never sold to anyone can still make you a provider. Whether a purely internal tool runs "under your own name" is a question for counsel.

| Situation | Role to examine | Why |
|---|---|---|
| You license software that contains AI | Deployer | You use the system under your authority |
| Your team trains a model and uses it internally | Provider and deployer | You developed it, put it into service for your own use, and use it |
| An agency builds an AI tool for you, under your name | Provider and deployer | Having it developed can be enough |
| Your team builds an assistant on a vendor's language model | Provider of the assistant, and deployer | The model comes from the vendor, the system from you |
| You put your own name on a high-risk system, or modify it substantially | Provider | The Act then gives you the provider's duties |
| You use another system, even a general one, for a purpose that makes it high-risk | Provider | Your change of purpose created the high-risk system |

The last row catches companies out. When HR begins to rank applicants with a general assistant, that is a new purpose. Record what an application is used for in your company, not only what the vendor sells it for.

Roles belong to legal entities. In a group, the company that builds a tool and the companies that use it can hold different roles, so record both.

### The risk classes, with business examples

The class belongs to the **use**, not to the application. One HR suite can contain a harmless text assistant and a potentially high-risk ranking function: two uses.

| Class | What it means | Examples from business applications |
|---|---|---|
| Potentially prohibited | A practice the law bans. Stop first, then examine | Inferring employees' emotions from their voices during calls, except for medical or safety reasons; scoring people by behaviour so that they are treated worse without justification; building a face recognition database by untargeted scraping of images |
| Potentially high-risk | A use in one of the sensitive areas named in the law, or a safety component of certain regulated products. The Act sets out substantial duties | Filtering or ranking job applications; assigning tasks based on individual behaviour; assessing a person's creditworthiness; pricing life or health insurance; marking exams |
| Transparency duties | People must be able to tell that AI is involved | A chatbot; synthetic voices; realistic generated images of people |
| Other AI uses | No specific class. General duties such as AI literacy, and other law such as the GDPR | Drafting text, translating, forecasting demand, sorting invoices |

Transparency duties can apply to a high-risk use as well.

Assessing the creditworthiness of a person is on the high-risk list; detecting financial fraud is excepted. Pricing life and health insurance is on it; pricing motor insurance is not. Inferring employees' emotions from their voices is banned; analysing written text without biometric data falls outside that ban. Small differences in purpose change the class, so write down the exact purpose before anyone classifies.

### The sensitive areas, translated into departments

| Area in the law | Where to look in your company |
|---|---|
| Employment and management of workers | HR, recruiting, workforce planning, call centre management, field service |
| Access to essential services | Lending, life and health insurance, public benefits, emergency call handling |
| Education and vocational training | Learning platforms, trainee programmes, certification, online exams |
| Biometrics | Video systems that identify people, voice analysis, emotion recognition. A door or time clock that only verifies that a person is who they claim to be is not on the list |
| Critical infrastructure | Safety components in electricity, water, gas, heating, road traffic, digital infrastructure |
| Law enforcement, migration, justice, democratic processes | Mainly public bodies. For companies: dispute resolution services and political campaigning |
| Safety components of regulated products | Products that need a third-party safety assessment under certain EU product laws, for example many medical devices and lifts |

HR deserves the first look. Selecting applicants, promotion, termination, task allocation based on behaviour and performance evaluation are all named.

### When a use in a sensitive area may be out of the high-risk class

The Act contains an exception for systems in these areas that pose no significant risk and meet a listed condition, for example because they only perform a narrow procedural task or a preparatory one. It never applies if the system profiles people, that is, evaluates them by automated processing of their personal data. Most scores and rankings of individuals will meet that description.

- The exception has to be argued and documented by the **provider**. For bought software, ask the vendor for that assessment. For an in-house system that task can be yours, together with the registration the Act attaches to it.
- "The recruiter makes the final decision" does not settle the matter. A ranking shapes the decision before the recruiter sees the first name.
- Record the use as potentially high-risk until counsel has accepted the exception.

### What the Act asks for a high-risk system you use

| The Act requires deployers to | What it means in daily work |
|---|---|
| Use the system according to the instructions | Obtain the vendor's instructions for use and compare them with your actual use |
| Assign human oversight | Name people with the competence, training, authority and support to intervene |
| Take care of input data | Where you control the input, keep it relevant and representative |
| Monitor and react | Watch the operation. If it may present a risk, suspend the use and inform the vendor and the authority. Report serious incidents immediately |
| Keep the logs | Keep automatically generated logs under your control for at least six months, unless other law provides otherwise |
| Inform employees | Before use at the workplace, inform the affected employees and their representatives |
| Inform the people concerned | Tell them when a system from the sensitive areas makes or supports decisions about them |
| Support the data protection impact assessment | Use the vendor's information for it where one is required |
| Cooperate with authorities | Name a contact |
| Explain | A person significantly affected by a decision can ask what part the system played in it |

Some deployers also assess the impact on fundamental rights before first use: public bodies, private companies that provide public services, and companies that use AI to score the credit of people or to price life and health insurance. Registration in the EU database is a matter for providers and public authorities; a private company that only uses a system does not register it.

### What changes when you are the provider

If the system is **not** high-risk, little changes: where it talks to people or generates content, building in the transparency becomes your task. For a **high-risk** system the Act requires of its provider:

- risk management over the whole life of the system
- governance of training, validation and test data
- technical documentation and automatic logging
- instructions for use, and human oversight by design
- accuracy, robustness and cybersecurity
- a quality management system
- conformity assessment, EU declaration of conformity, CE marking and, for the sensitive areas, registration
- monitoring after release and reporting of serious incidents

A small analytics team can bring this list on the company without knowing it. Find in-house systems while the design is cheap to change, and ask first whether the function that raises the class is needed at all.

### Duties beyond the high-risk class

- **AI literacy.** Providers and deployers take measures to support the AI literacy of the people who work with their AI systems. The register tells you who they are.
- **Transparency for providers.** A system that talks to people makes clear that it is AI, unless that is obvious. Output of generative systems carries a machine-readable mark. Both matter to you when your team built the system.
- **Transparency for deployers.** You disclose realistic artificial images, audio and video of real people, places or events as artificial, and AI-generated texts that inform the public on matters of public interest, unless a person has reviewed them and someone holds editorial responsibility. People exposed to emotion recognition or biometric categorisation are informed. Each rule has exceptions.
- **Prohibitions.** They cover bought and in-house systems alike.

## Part 3. Prepare

### Decide the scope in one sentence

A usable scope sentence reads: "All active applications in the inventory of the group companies in the EU, bought and built in-house, including pilots." Write down what is outside and why. If a company outside the EU runs a system whose output is used in the EU, put it inside: the Act can reach it. An auditor accepts a boundary; a silent gap is a finding.

Make sure these are covered:

- in-house applications, including macros, notebooks and scripts that a department depends on
- add-ons and modules that are licensed separately
- pilots and proofs of concept with real data
- applications a service provider runs for you
- AI assistants inside office, development and collaboration software

### Give the register a mandate

The register needs a sponsor on or near the board, one accountable owner in compliance or AI governance, and the enterprise architect who holds the inventory. The facts come from two people per application. The application owner knows functions, settings and, for in-house tools, the method. The business process owner (BPO) answers for a process such as recruiting or accounts receivable and knows what the output is used for. (BPO has nothing to do with outsourcing here.) If your company does not use the title, take the head of the department that relies on the application.

### Responsibility matrix

A = accountable, R = does the work, C = consulted, I = informed. Adapt it, but keep one A in every row.

| Task | Sponsor | Enterprise architect | BPO | Application owner | Compliance | DPO | IT security | Works council | Legal |
|---|---|---|---|---|---|---|---|---|---|
| Set scope and mandate | A | C | I | I | R | C | C | I | C |
| Deliver the inventory export | I | A, R | I | C | C | I | C | I | I |
| Screen and review coverage | I | C | I | C | A, R | I | I | I | I |
| Identify in-house AI | I | C | C | A, R | C | I | C | I | C |
| Attest the use | I | I | A, R | C | C | I | I | I | I |
| Classify flagged uses | I | I | C | C | A, R | C | C | I | C |
| Decide on potentially prohibited uses | A | I | R | C | R | C | C | C | C |
| Inform employees, together with HR | I | I | R | I | A | C | I | C | C |
| Link to processing records and impact assessments | I | I | C | C | C | A, R | C | I | C |
| Update the register | I | R | I | C | A | I | I | I | I |
| Review the register regularly | I | C | C | C | A, R | C | C | I | I |

"Compliance" stands for whoever owns the register. The rights of the works council depend on national law and on your agreements. Involve it when you start, not when the first flagged HR function is on the table.

### Prepare the export

Taarpud reads one table with one row per application.

| Field | Need | What it is for |
|---|---|---|
| Application name | Required | Identifying the product |
| Vendor | Strongly recommended | Separates products with the same or a similar name |
| Unique identifier | Required for the register update file | Brings the result back to the right record |
| Product name | Helpful | When the application carries an internal name |
| Description, business capability, department, lifecycle status | Helpful | Context for the people who read and assess the result |
| Already marked as AI | Helpful | Shows what was declared and what was not |
| Name and email address of the BPO | Recommended | Groups the questions and addresses the emails |

Leave out contract values and comments about people.

### Exports by source system

Menus and data models differ between versions and companies, so this table names records and fields.

| Source | What to export | Watch out for |
|---|---|---|
| LeanIX | The fact sheets of type application with ID, name, lifecycle, business capability and the responsible person | In the standard model the vendor is not a field of the application: it is the provider linked through the IT component. Add it to the export, or fill the column before you import. Leave processes and interfaces out |
| ServiceNow | The business application records with number, name, vendor, business owner, department, business process and lifecycle stage | Export business applications, not application services or every installed software item. References should appear as readable names |
| Archer | The application records with the tracking ID, name, vendor, business owner and status | Check with your administrator that this ID can serve as a key for imports. Flatten entries with several owners into one row, with the leading owner |
| Excel | The first sheet, with a single header row and one application per row | Remove merged cells, subtotals and colour codes that carry meaning. Paste values in place of formulas |

If your company already uses LeanIX surveys and the quality seal, or attestation in ServiceNow or Archer, use that word and that channel with your owners.

### Find what the inventory does not list

Inventories tend to be good at licences and weak on things people built. Before you export, ask five sources:

1. IT operations: which scheduled jobs and internal services run for a department?
2. The data or analytics team: which models are used for real decisions, however informally?
3. Development leads: which of our products or tools call an external AI service?
4. Finance, HR, logistics and production: which file or tool would stop your month-end, your roster or your shift if it disappeared?
5. IT security and accounts payable: which AI services appear in single sign-on, in web traffic reports or on expense claims?

Add what you find as ordinary rows with an identifier. For in-house tools, put your own company name in the vendor column.

## Part 4. Screen

### How Taarpud reaches a result

1. **AI reads.** It works through vendor documentation at a scale no team can manage and proposes facts: this product has this function, described on this page.
2. **A person confirms.** A finding counts as "Known" only after a person has compared it with the source. Until then it is marked "Indicated".
3. **Rules classify.** A rule engine for the EU AI Act turns the facts into a class. The same facts always give the same result.

For in-house applications the facts come from targeted questions to the application owner and the BPO. The same rules classify both. No AI model runs while you screen: the library, a product catalogue and the rules are already in the page.

### Run your first screening

The self-service screening, Taarpud Scan, runs in your browser without an account and is free for up to 25 applications. For a larger inventory, ask us for a price.

1. Open [Taarpud Scan](/scan/) and drop your file on "Import your application inventory", or press "Choose a file".
2. The page recognises the columns and shows the result at once. "How we read your file" tells you what it understood and which rows it left out.
3. If a column was read wrongly, press "Change the field mapping". Identifier, name and vendor matter most. There you can also set the "Date the scan refers to" and your name, which appear in the files you export.
4. Open "Coverage of your inventory" first, then read the figures and the red flags.
5. Press "Save scan". The browser keeps nothing by itself.

To see a finished result first, choose "Open the invented example". One of the three sample inventories shows typical data problems.

### Choose a good first batch

Take HR and recruiting, the customer service platform, the meeting tool, everything that assesses credit, risk or prices for individuals, and three to five in-house tools with a score, a forecast or a recommendation. Add two applications you believe contain no AI as a control.

### Screen in-house applications

Open the application in the result and choose "Built in-house". The page then prepares questions for its owner: whether the tool learns from data or generates content, and what it is used for. The rules derive the class from the answers and take into account that your company may be the provider as well as the deployer.

The screening holds one contact per application. For an in-house tool, name the person who can speak for both the method and the use, or ask the two of them to answer together.

Do this for harmless tools as well, because a "No" with name and date is evidence, too.

### Coverage: read this first

The library of products a person has checked is being built up. For applications outside it, fixed rules read the words of your own inventory and compare name and vendor with a product catalogue. What they find is marked "Indicated": no person has confirmed it yet, and a notice above the figures says how many findings that concerns.

"Not checked" stands beside every application without proof, also where name, vendor and description gave no hint. It may still contain AI. Where your inventory says that people are judged or their mood is read, the page asks about it first, even if the word AI is missing. Three ways to close the gap:

- ask the BPO, with the questions the page prepares for bought applications as well
- correct vendor and product names, because internal nicknames prevent a match. If the page suggests a product, confirm it with "Yes, this is the product"
- have the whole inventory researched by us, as described in [Shadow AI](/shadow-ai)

### What the full service adds

For a whole portfolio, Taarpud does the work for you: research in vendor documentation, release notes and contract terms, all files for your complete export with the rule behind each class, a duty checklist for each potentially high-risk use, a 90-day plan and a working session with your team. You send us an export; we need no access to your systems.

## Part 5. Read the dashboard and decide

### The four figures

| Figure | How to read it | What to do with it |
|---|---|---|
| Applications screened | Your scope, without excluded rows | Compare it with the inventory and explain the difference |
| Contain AI | At least one AI function is documented or was stated by a named person | Your minimum register size |
| Red flags | Applications with a potentially prohibited or potentially high-risk use | Your work list for this week |
| Need attestation | Applications where the known facts leave a question open, usually what the function is used for | Your attestation round |

One application can appear in several figures, so do not add them up.

### The statuses and your next step

| Status on the screen | Meaning | Next step |
|---|---|---|
| "Potentially prohibited" | The known facts match a practice the law bans | Pause the function and start Part 8 today |
| "Potentially high-risk" | The known facts match a use from the sensitive areas | Confirm the use, then assess it with Part 8 |
| "Potentially prohibited or high-risk, not settled" | An answer touches safety, public authorities or influencing people, and several rules could apply | Narrow down the use with the owner and involve counsel |
| "Attestation needed" | The facts about the use are missing | Send the questions to the BPO |
| "Expert review needed" | Answers are uncertain or contradict each other | Clarify in a call, record the later answer |
| "Contains AI" | AI is present, no red flag from the known facts | Register it, check transparency duties |
| "No AI feature found in the vendor's documentation" | A person read the vendor's pages on the date shown | Register the result with that date and screen again later |
| "The name suggests AI: check it" | A word in the name or description is only a hint | If it means nothing, press "The name does not mean AI". Otherwise ask the vendor or the BPO |
| "Possible ban, question open" | Words in your inventory may describe a practice the law bans | Clarify it first, with your legal adviser |
| "Not checked" | No evidence yet, also where your inventory gave no hint | Ask the BPO or have it researched |

Look for "AI found, not declared in your inventory": it is the finding that justifies the exercise in front of your sponsor.

### Look at one finding properly

Open an application to see each AI use, the reason for its status, the source with the date it was read, the duties that may apply and the next step. Before you act on a red flag:

1. Open the source and compare the documented purpose with what your department does.
2. Check edition and module. The function may belong to a package you do not license.
3. Ask whether it is switched on, and by whom.

### Worked example: AI you bought

*Sample data. Company, products and people are invented.*

Halvern Pumps screens its inventory. One row reads "HR Suite, vendor: Exemplar Software, owner: Head of Recruiting, AI: no".

| Step | What happens |
|---|---|
| Finding | The vendor's documentation describes the add-on Talent Match, which ranks applicants by how well they fit a vacancy |
| Evidence | Link to the product page and the date it was read; verified by an analyst |
| Classification | Potentially high-risk, because the use concerns the selection of job applicants. The exception is unlikely to help, because the function evaluates individuals |
| Question to the BPO | Does your team use Talent Match? For decisions about applicants? |
| Attestation | "Yes. Two recruiters use the ranking for the first selection" |
| Role | Deployer. The vendor is the provider |
| Decision | Ranking switched off until oversight, information for applicants and the vendor's instructions for use are in place |
| Register | A new entry "HR Suite, Talent Match", next to the existing application record |

The text assistant for job advertisements in the same suite becomes an entry of its own, without a red flag.

### Worked example: AI you built

*Sample data. Company, products and people are invented.*

The same company has a tool called Shift Planner, built by two people in production planning. They call it "the roster script", and nobody thought of it as AI.

| Step | What happens |
|---|---|
| Origin | Marked "Built in-house" |
| Questions to the application owner | What goes in: attendance over three years. What comes out: a probability of absence for each employee and a proposed roster. Does it learn from data: yes, it is retrained each quarter |
| Is it an AI system? | Probably yes. A trained model makes predictions about people |
| Question to the BPO | Is it used for decisions about staff? "Yes, unpopular shifts go to people with a high predicted absence" |
| Classification | Potentially high-risk, because tasks are allocated based on individual behaviour. Absence records can reveal health data, so the DPO is involved |
| Role | Deployer, and possibly provider: the company developed the system and put it into service for its own use |
| Decision | The prediction per person is removed. The new version forecasts how many people each shift needs. Counsel reviews it |
| Register | An entry for the old version with its date of withdrawal, and one for the new version with the reasoning |

For Talent Match, Halvern Pumps can only decide how to use the function. Shift Planner it can redesign, and the duties change with the design.

### Set priorities

Begin with potentially prohibited uses that are switched on, then potentially high-risk uses that affect applicants, employees or customers. Unsettled flags, open answers and transparency duties come next. Finish with everything marked "Not checked", starting with HR, customer service and finance.

## Part 6. Attestation by business process owners

### Why the BPO attests

Vendor documentation says what a function can do. The risk class depends on what your department does with it, and the person who answers for the process has to state that.

### Questions that produce usable answers

"Do you use AI?" produces guesses. Ask about the work.

**For every application**

1. Does your team use the function, even occasionally?
2. What do you use the result for? Please give one recent example.
3. Whom does it affect: applicants, employees, customers, others?
4. What happens when the result is wrong?
5. Can a person see why the result came about and change it? How often does that happen?

**In addition for in-house applications, to the application owner**

1. The five questions of the test in Part 2, starting with what goes in and what comes out.
2. Does the data concern people?
3. Does a system act on the output without a person?
4. Under whose name is the tool offered, and does anyone outside the company use it?

The screening prepares its own, shorter set. Use this list for the conversation about flagged and in-house applications.

### Send the questions

1. Open "Verify with BPOs" and select the people to ask.
2. Press "Save the scan and prepare the requests". You need the saved file later to read the answers.
3. For each person there is a prepared email with a link to their questions. Press "Open in my email program", or use "Copy the text" and paste it yourself, which also works for long emails. It leaves from your own account, so the recipient sees a sender they know.
4. If an answer is outstanding, press "Remind". The new email holds the same link.

One link covers up to 40 applications or functions. The recipient needs no account and can answer on a phone.

The page prepares requests for open points only. Where the vendor's documentation alone raised a red flag, call the BPO. You can enter the answer in the application under "Record answers yourself"; it is recorded under the name in the field "Your name", so keep a note of who gave it.

### What the process owner sees

One question at a time, each with an explanation and an example. The answers are "Yes", "No" and "Not sure"; for the question about use, the second reads "No, my team does not use it".

The questions on purpose cover seven kinds of use, from decisions about staff and job applicants to the safety of products and essential supplies. They follow the sensitive areas and prohibited practices of the EU AI Act.

At the end the BPO checks the answers, types a name, presses "Create my code" and sends the prepared reply back by email. It holds the answers in words as well.

### Feed the answers back

Open the saved scan, go to "Verify with BPOs", paste the whole reply under "Import the reply" and press "Read the reply". You see what would change, and nothing changes until you press "Apply these answers". If the text is damaged or belongs to another scan, the page says so and leaves the result as it is.

### Email to a business process owner

The prepared email in the tool is short. For the first round, send this one in advance, from the sponsor or from compliance.

> Subject: Your attestation for [application]: which AI functions do we use?
>
> Dear [name],
>
> our company is completing its AI register. The EU AI Act attaches duties to the AI systems we provide or use, and we can only meet them for systems we know about.
>
> You are responsible for [process]. We need your attestation for [number] applications, among them [application]. Its documentation describes the function "[function]". It can [what the function does in one sentence].
>
> You will receive a link with a few questions. They concern your daily work and need no technical or legal knowledge. "Not sure" is a valid answer; we will then call you.
>
> Please answer by [internal date]. Until then, do not switch on new AI functions in these applications without contacting us.
>
> We enter your answer in the AI register with your name and the date. If a use needs a closer look, we discuss the next step with you before anything is decided.
>
> Questions: [contact, telephone].
>
> Kind regards
> [name, role]

### Addition for teams that built a tool

> You or your team developed [tool]. We are not looking for mistakes. A trained model, a score, a forecast or a connection to a language model can make a tool an AI system in law, even if nobody in the team uses that word. Please tell us what goes into the tool, what comes out, whether it learned from data, and who acts on the result.

### When answers are difficult

| Situation | What to do |
|---|---|
| "Not sure" | Keep the stricter status. A call of ten minutes usually settles it |
| "We do not use it" | Record that. The function is still in the product, so have it switched off and screen again later |
| Two departments use it differently | Make two entries in the register. The screening holds one answer per function, so let the stricter use stand there |
| Nobody feels responsible | Ask who would complain if the application were switched off tomorrow. That is your BPO |

A "Not sure" never makes a result milder. An answer that would remove a red flag waits for your decision, with your name and your reason.

### How strong is an attestation

It shows that a person who typed this name answered on this date. There is no login, so keep the reply email: it comes from a company account. For uses with a red flag, add a short call or a signature.

## Part 7. Update the register

### One entry per use

Build the register around the AI use, with a link to the application. If your tool only allows fields on the application, record the strictest class there and keep the uses in a linked table.

**General assistants** such as an office copilot or a chat tool need a rule of their own, because nobody can list every prompt. Make one entry for the general use, with the purposes you allow and exclude. Add a separate entry as soon as a team uses the assistant for a sensitive purpose or builds an agent or a fixed workflow on it.

### A register entry with all fields

*Sample data, continued from the example in Part 5.*

| Field | Example | Comes from |
|---|---|---|
| Application and identifier | HR Suite, APP-01877 | Inventory |
| Origin | Vendor: Exemplar Software | Inventory |
| AI function | Talent Match | Screening |
| Intended purpose according to the vendor | Support in the preselection of applicants | Vendor documentation |
| Our actual use | First selection for technical positions | BPO |
| People affected | External applicants | BPO |
| Personal data | Yes, application documents | Data protection officer |
| Using company and our role | Halvern Pumps, deployer | Compliance |
| Status | Potentially high-risk | Screening |
| Reason | Selection of job applicants | Screening |
| Evidence | Link to the vendor page, read on 3 March; reply of the BPO, 6 March | Screening, attestation |
| Attested by | Head of Recruiting, 6 March | BPO |
| Decision | Switch off the ranking until the measures are complete | Compliance and BPO |
| Legal assessment | Requested; result, name and date to follow | Legal |
| Human oversight | Team lead Recruiting, training planned | BPO |
| Information for applicants and employees | Draft with Legal; works council informed on 9 March | BPO, HR |
| Instructions for use | Requested from the vendor | Application owner |
| Links | Record of processing activities, impact assessment, contract | Data protection officer, procurement |
| Next review | With the next major release, at the latest in six months | Compliance |

For an in-house system, add these fields:

| Additional field | Example: Shift Planner, new version |
|---|---|
| Our role | Deployer; provider role with counsel |
| Decision "AI system: yes or no" with a reason | Yes, trained on data, produces predictions |
| Method | Trained forecast of the number of people each shift needs |
| Training data | Order volumes and headcount per shift, three years, no data on individuals |
| External models or services | None |
| Version and documentation | 2.0; repository and description of the model |

**Start small.** Eight fields carry the register: application, AI function, origin, actual use, people affected, status with reason, evidence with date, responsible BPO. For uses without a red flag they are usually enough. Add the rest where there is a red flag.

### Download the files

Go to "AI register", enter your name, tick "I have looked at the result and release these files" and press "Release and download".

| File | What it is for | When it is available |
|---|---|---|
| "Preliminary note (Word)" | A first summary for sponsor and counsel, from the library alone and before any attestation | Right after the screening |
| "Classification sheet (Excel)" | One line for each AI use with function, source and date, who stated what, the result and the duties that may apply. The working basis for the register and for counsel | When every red flag is confirmed and nothing is open |
| "Register update (Excel)" | Your identifier and the status of each application | As above, if your file has a unique identifier |
| "Red flag memo (Word)" | Each red flag with the next step you chose, and the red flags you cleared with reason and name | As above |

If something is missing, the page lists it under "What is still missing". "Not checked" does not hold the files back. An open expert review does; if you cannot settle it soon, use "Exclude this application" with a reason and treat it separately. The files are in English, carry their legal status and list the points your counsel has to confirm.

### Load the result into your inventory

The register update file has two columns: your own identifier, unchanged, and the classification as a short text with its date. Your administrator loads it.

1. Have a text attribute created for the classification.
2. Adapt the file to your import. LeanIX expects the columns ID, type and name in every import file, so add type and name from your export. In ServiceNow and Archer, the administrator sets the identifier as the field that matches records.
3. Test on a copy and compare the number of matched records with the number of rows.
4. Load it into the live system and note the date.
5. Transfer the further fields for flagged uses from the classification sheet.

If an application name looks like a web address, open the application and set a plain name under "Name to use in exported files".

## Part 8. Act on potentially prohibited and high-risk uses

### Status, assessment, decision

"Potentially prohibited" and "potentially high-risk" are statuses: the known facts match a rule, and a person has to look at the use now. Counsel makes the assessment, and your company takes the decision. Keep the three apart in the register, each with a name and a date.

### Potentially prohibited: step by step

1. **Pause the function.** Have it switched off, or stop using it. Record who did it and when.
2. **Preserve the facts.** Save the vendor page, the settings and the list of users. Do not delete logs or results before counsel has agreed.
3. **Establish the facts.** What does the function analyse? Since when? On whom? With which effect? For emotion recognition: does it analyse voice, face or only written text, and is there a medical or safety reason?
4. **Inform the right people.** Sponsor, legal, data protection officer; if employees are affected, HR and, depending on your rules, the works council.
5. **Obtain the legal assessment** with the case file described below.
6. **Decide.** Remove it for good, change the use, or continue after a documented legal clearance.
7. **Check for repetition.** Does another subsidiary or another tool do the same?
8. **Close the entry.** Record decision, reason, name and date. Do not delete it.

In the screening, open the application, choose "Switch the feature off" or "Have it assessed" for the flagged use and press "Confirm". This records your choice for the red flag memo; the switching off is up to you.

### Potentially high-risk: step by step

1. **Confirm the use.** Is the function switched on? Is it used for the sensitive purpose?
2. **Determine your role.** Deployer for bought software, possibly provider for in-house systems and after changes of purpose.
3. **Ask the vendor** for classification, instructions for use and logging. For an in-house system, collect the documentation from the team.
4. **Choose one of the four routes** in the table below. Ask first whether you need the function at all.
5. **Work through the duties** from Part 2, the information of employees and people concerned included, and assign each to a person.
6. **Check data protection.** Does an impact assessment exist, and does it mention the AI function?
7. **Have counsel confirm** class and measures, then enter the decision.

| Route | When it fits | What remains to be done |
|---|---|---|
| Switch off | Little benefit, or nobody uses it | Confirm that it stays off after updates |
| Restrict | The benefit does not depend on the sensitive function | Document settings, instruct users, check regularly |
| Redesign | You built it, or you can influence the design | New version, new assessment, evidence for the change |
| Operate as high-risk | The function is important to the business | Meet all duties, monitor, review |

For redesign, the lever is often a single function: a score nobody needs, a ranking that could be a list, a prediction for each person where one for the team would do. The [De-scoping sprint](/de-scoping-sprint) examines this for one system at a fixed price and documents the result for your counsel.

### Case file for counsel

- [ ] Function and use, one sentence each
- [ ] Source with date and vendor's statement, or a technical description by the development team
- [ ] Attestation of the BPO
- [ ] People affected, and the effect on them
- [ ] Your role and the reason for it
- [ ] Settings, users, period of use
- [ ] The reason for the status, and the duties listed in the classification sheet
- [ ] One precise question to counsel

### How a red flag is cleared

A red flag does not disappear by itself. If a new answer, a corrected product or a newer rule would remove it, the page shows the change and waits. You choose "Clear the red flag" or "Keep the red flag", with name and reason. A cleared flag stays documented in the memo. If the use could fall under several rules, no click settles it: narrow it down with a later answer, or exclude the application with a reason.

### If the AI can act by itself

AI agents send messages, change records or start processes, and content they read can contain instructions from an attacker. Record for each agent which tools it can use and which data it can read, limit both, and have it tested before release. The [Crash-Test](/crash-test) examines one agent in your test environment.

## Part 9. Stay compliant

### The register is an operating process

Build these triggers into processes you already have.

| Trigger | Who notices it | What happens |
|---|---|---|
| Purchase or contract renewal | Procurement | Questions to the vendor before signature; entry before first use |
| Major release | Application owner | Read the release notes for AI functions; check the settings |
| New in-house tool or model | Development lead | The test from Part 2 as a step in the release process |
| Model retrained or exchanged | Development lead | Check method, data and purpose; update the entry |
| New purpose for an existing tool | BPO | Reassess before use; the role can change as well |
| Incident or complaint | Support, IT security, data protection | Check entry, monitoring and reporting duties |
| Decommissioning | Enterprise architect | Close the entry, keep history and evidence |

### A rhythm that works

This is our recommendation, not a legal requirement:

- **Each month:** new purchases and releases, open answers and decisions.
- **Each quarter:** HR, customer service and finance applications; report to the sponsor.
- **Twice a year:** the whole inventory; renew the attestations for all flagged uses and sample the others.
- **After every rule change:** screen again, because a new rule can give known facts a new class.

A saved scan that you reopen is worked out again with the current library and rules, and the page lists every changed status. Press "I have seen these changes" once you have read them. For a changed inventory, start a new scan with a fresh export.

### Two gates for in-house development

**At the idea.** Ask in the project request: "Does the result come from rules we write, from data, or from a model of another company?" Data or a model leads to a register candidate.

**Before release.** The register entry exists, with purpose, people affected, reviewed class and owner. A potentially high-risk system is not released without a decision by the responsible person.

### What to ask a vendor

Ask before signature and at each renewal, and have counsel turn the answers into contract clauses:

- Which functions contain AI, for which intended purpose, and how do you classify them? If you rely on an exception from high-risk, may we see your documented assessment?
- Is the function active by default, and can we switch it off?
- Which data does it process, where, and is our data used for training?
- Do we receive instructions for use, including human oversight and logging?
- Will you notify us before you add or materially change an AI function?

### Evidence for an audit

| Question of the auditor | Evidence you show |
|---|---|
| How do you know your list is complete? | Scope sentence, inventory export with date, reasons for omissions, enquiry about in-house tools |
| How was this function found, and why this class? | Source, date, facts and duties in the classification sheet; the legal assessment |
| Who confirmed the use? | Attestation with name and date, reply email |
| Who decided, and what happened with the red flags? | Decision with reason, name and date; red flag memo, including cleared flags |
| How do you keep it current? | Triggers, last review, list of changes |
| And your own developments? | Decisions on "AI system: yes or no", with reasons |

Store with each screening the export, the saved scan, the released files, the reply emails and the decisions. The released files are your record of what you knew on that day, because a reopened scan shows today's result.

Test yourself each quarter with five entries, at least one of them in-house and one without a red flag. Open the source, call the BPO, follow one red flag through to the decision, and note the result.

### Figures for the sponsor

Always report the same few numbers: share of the inventory screened, AI uses by class, uses not declared before, share attested, red flags without a decision and their age, in-house systems with a named owner.

### One register for several rules

| Framework | What it asks, in short | How the register connects |
|---|---|---|
| GDPR | Records of processing activities (with an exemption for smaller organisations), impact assessment before high-risk processing, rules on automated decisions about individuals | Mark uses with personal data; link the processing record and the assessment |
| ISO/IEC 42001 | Voluntary standard with requirements for an AI management system | The register shows which AI the management system has to cover, with risks and owners |
| NIST AI RMF | Voluntary framework with the functions Govern, Map, Measure and Manage. It includes mechanisms to inventory AI systems | The register can serve as that inventory; purpose and people affected feed "Map" |
| DORA | Financial entities document ICT-supported functions and keep a register of ICT third-party contracts | Link the AI use to the ICT asset and to the contract |
| NIS2 | Risk management for essential and important entities, including supply chain security | Vendor AI functions and agents belong in supplier risk and access control |

None of these is met by a register alone, but one verified register spares you asking the same departments the same questions for each of them.

### If your customers ask you

Enterprise customers ask their suppliers about models, data, oversight and classification, and register entries with evidence are the raw material for your answers. If a deal is waiting for them, the [Deal Unblocker](/deal-unblocker) produces the completed questionnaire and the evidence pack in five working days.

## Part 10. Reference

### Evidence levels

| Level | What stands behind it | What it is good for |
|---|---|---|
| "Known" | A person checked the fact against the vendor's own page. Link and date are shown | Function and vendor information |
| "Confirmed" | A person who typed the name shown answered a question or confirmed the red flag | Actual use, in-house applications |
| "Indicated" | Fixed rules read it from your inventory or our product catalogue. No person has confirmed it | A first overview, and the questions to ask |
| "Not checked" | No confirmation. A hint from a name, an entry in your own file or a "Not sure" remains here | The next question to ask |

If a BPO states "no AI" for an application outside the library, the statement is recorded with the name, and the application stays "Not checked".

### File requirements

| Point | Requirement |
|---|---|
| Format | Excel (.xlsx) or CSV |
| Size | Up to 10 MB and 10,000 rows |
| Required | A column with the application name |
| For the register update | A column with a unique identifier |
| Formulas | Are not run. Paste values instead |
| Refused | Files with macros or links to other files, and files with a password |

### Data protection of the screening

The self-service screening works in your browser. Your inventory is not uploaded, and Taarpud receives neither application names nor owners nor answers. Once loaded, the page also works without an internet connection.

| Data | Where it goes | What to do |
|---|---|---|
| Saved scan | A file on your computer with inventory, names and answers | Protect it like the inventory itself |
| Email to a BPO | Your own email system. The link contains names of applications and functions, the language and a random number; it does not contain your company name or the recipient's name | Send it to people who may see these names |
| Reply of the BPO | Your own email system. It contains the typed name, date, applications and answers | Store it as evidence, with access restricted |

The company that hosts our website sees that the page was opened, from which network address, when and with which browser, but not your inventory. The link in an email also stays in the recipient's browser history, and email security products may open or rewrite it. The page cannot control browser extensions or company software on the computer.

Attestations contain names of employees. Before the first round, agree with your data protection officer on purpose, access and retention, and tell the recipients. With the full service you send us an export, and we agree beforehand how we handle it.

### What a screening covers

State this boundary in your report.

- It covers the applications in your inventory. Finding unrecorded tools is described in Part 3.
- It relies on what vendors document and owners state. It does not read code, network traffic or logs.
- It shows the situation on the reference date, under the EU AI Act. Other jurisdictions need a separate assessment.
- The absence of a red flag is not a clearance. Your counsel makes the legal assessment.

### Questions and answers

**The vendor says its product is compliant. Is that enough?**
No. Each role has its own duties. The vendor can speak for the product. Purpose, oversight and the information of employees are in your hands, and so is the input data you control.

**The function is off. Should we register it?**
Yes, we recommend it: "available, not in use", with date and name. An update or a new administrator can change it.

### Glossary

| Term | Meaning in this guide |
|---|---|
| AI register | The record of all AI uses with purpose, class, owner, evidence and decisions. Also called AI inventory |
| AI use | One AI function used for one purpose. The unit that is classified |
| Attestation | A named person's dated statement on whether and for what a function is used |
| Business process owner (BPO) | The person answerable for a business process and for what an application does in it |
| Deployer, provider | The two main roles in the Act, explained in Part 2 |
| Red flag | A potentially prohibited or potentially high-risk use that a person has to assess |
| Shadow AI | AI in use that is missing from the register, whether bought or built in-house |

### The checklist on one page

**Prepare**

- [ ] Sponsor, scope sentence and responsibilities agreed
- [ ] Inventory exported with name, vendor, identifier and BPO
- [ ] In-house tools, models, scripts and AI subscriptions added
- [ ] Works council, data protection officer and IT security informed

**Screen**

- [ ] Field mapping checked, reference date set, duplicates settled
- [ ] In-house applications marked, coverage noted, scan saved

**Attest**

- [ ] Advance email sent by the sponsor or compliance
- [ ] Questions sent to BPOs and application owners
- [ ] Answers read in, contradictions clarified

**Decide**

- [ ] Potentially prohibited uses paused, assessed, decided
- [ ] Potentially high-risk uses confirmed, role determined, route chosen
- [ ] Employees and people concerned informed where the law asks for it

**Register**

- [ ] One entry per AI use, with evidence, owner and date
- [ ] Register update loaded and number of records compared
- [ ] Released files, saved scan and export archived

**Stay current**

- [ ] Triggers built into purchasing, renewals, releases and development
- [ ] Two gates for in-house development in place
- [ ] Next screening, report and sample check scheduled

[Screen your inventory](/scan/)
