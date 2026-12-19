import { ORG_ID, SITE } from "@/lib/seo";
import { ownPath } from "@/lib/site";

/**
 * The seven certifications, in one place.
 *
 * This used to live inside the course grid (now
 * sites/training/components/course-grid.tsx), which is a
 * client component — so the parent page, the child pages and the JSON-LD had
 * no way to share it without pulling the grid's React into all three. Moving
 * it here lets the hub, the seven children and every schema node derive from
 * one definition, which is the whole reason the split is safe to make.
 *
 * `id` is load-bearing and must not be renamed: it is the anchor target on the
 * hub (sites/training/components/course-grid.tsx), the last segment of the
 * child URL, and the name of each built course page that scripts/build-seo.py
 * lists in the sitemap. Any existing /training#rhcsa link maps 1:1 onto
 * /training/rhcsa because of it.
 *
 * Tailwind scan marker for sites/training/lib (checked by scripts/check.mjs):
 * [--nrdyn-scan-sites-training-lib:1]
 */

export interface Course {
  id: string;
  category: "redhat" | "cloud" | "network" | "ai";
  badge: string;
  title: string;
  summary: string;
  meta: { label: string; value: string }[];
  featured?: boolean;
  /**
   * Present only when a full page has been written. The predicate is
   * load-bearing in three places at once — generateStaticParams, whether the
   * hub card links out or stays anchor-only, and which URLs reach the sitemap
   * — so a page can never ship before its content exists.
   */
  detail?: CourseDetail;
}

export interface CourseDetail {
  /** Child <title>. Deliberately not the hub's, which targets the category. */
  metaTitle: string;
  /** For running prose. `title` carries the exam code and wraps to three lines
   *  inside a display-size heading; this is what you'd say out loud. */
  shortName: string;
  metaDescription: string;
  keywords: string;
  /** h1, split so the second half can take the accent colour. */
  headingLead: string;
  headingAccent: string;
  lede: string;
  vendor: string;
  /** Public vendor objective domains, in the vendor's own grouping. */
  objectives: { name: string; blurb: string }[];
  labs: string[];
  audience: string[];
  prerequisites: string[];
  exam: {
    code?: string;
    format: string;
    length?: string;
    /** Anything specific worth knowing before booking. */
    note: string;
  };
  /** Cert-specific questions. Several of these were on the hub, competing. */
  faqs: { q: string; a: string }[];
  /** Feeds the Course node on both the hub and this page. */
  schema: { name: string; description: string; workload: string };
}

/* Every workload figure below matches the `meta` value on the same course.
   Two URLs describing the same course in different numbers is the site
   contradicting itself, and it is the easiest thing in this file to get wrong.

   Content rules held throughout: no pass rates, no student counts, no
   instructor names, no prices, no salary or job-outcome claims. Exam domains
   are public vendor facts and are the one part of this that can be stated
   flatly. Exam length changes at the vendor's discretion, so every page also
   sends the reader to the vendor's own page before booking. */

export const COURSES: Course[] = [
  {
    id: "nvidia-agentic-ai",
    category: "ai",
    badge: "Most in-demand",
    title: "NVIDIA-Certified Professional: Agentic AI (NCP-AAI)",
    summary:
      "Train for the NVIDIA-Certified Professional: Agentic AI (NCP-AAI) certification: building, deploying, and operating agentic AI systems on NVIDIA's stack, taught by engineers who run agents in production.",
    meta: [
      { label: "Level", value: "Intermediate–Advanced" },
      { label: "Format", value: "Live + self-paced" },
      { label: "Workload", value: "~32 hrs" },
      { label: "Labs", value: "Hands-on" },
    ],
    featured: true,
    detail: {
      metaTitle: "NVIDIA Agentic AI Certification Training (NCP-AAI) — Nrdyn",
      shortName: "NVIDIA Agentic AI",
      metaDescription:
        "NCP-AAI training from Nrdyn: build, deploy, and operate agentic AI systems on NVIDIA's stack, taught by engineers who run agents in production.",
      keywords:
        "NVIDIA Agentic AI certification training, NCP-AAI course, NVIDIA-Certified Professional Agentic AI, agentic AI training, AI agent deployment course",
      headingLead: "NVIDIA Agentic AI",
      headingAccent: "certification training.",
      lede: "The NVIDIA-Certified Professional: Agentic AI credential covers the part of AI engineering that is hardest to learn from a tutorial — what happens after the agent works on your laptop. This course is built around that gap: orchestration, tool use, retrieval, evaluation, and the operational discipline an agent needs before it can be trusted with real work.",
      vendor: "NVIDIA",
      objectives: [
        {
          name: "Agent architecture and orchestration",
          blurb:
            "How an agent decomposes a goal into steps, when to use a single agent against a multi-agent graph, and where to put the boundaries. Most agent failures are architectural rather than model failures, and they are visible in the design before they are visible in production.",
        },
        {
          name: "Tool use and function calling",
          blurb:
            "Designing the tool surface an agent is given: schemas that constrain rather than merely describe, idempotent operations, error messages written to be read by a model, and the difference between a tool that fails loudly and one that quietly returns something plausible.",
        },
        {
          name: "Retrieval and grounding",
          blurb:
            "Embeddings, vector search, chunking that survives contact with real documents, and reranking. Covered alongside the evaluation work, because a retrieval change that looks better in isolation is the classic way to make an end-to-end system worse.",
        },
        {
          name: "Inference and serving on the NVIDIA stack",
          blurb:
            "Serving models with NVIDIA's inference tooling, batching, quantisation trade-offs, GPU memory arithmetic, and reading a utilisation graph well enough to know whether you have a throughput problem or a latency problem.",
        },
        {
          name: "Evaluation and observability",
          blurb:
            "Building an evaluation set before building the agent, offline scoring, tracing a multi-step run end to end, and the instrumentation you need to answer 'why did it do that' about a request from three days ago.",
        },
        {
          name: "Safety, guardrails, and operations",
          blurb:
            "Input and output guardrails, prompt-injection handling for agents with real tool access, human-in-the-loop checkpoints, cost control, and the deployment patterns that let you roll an agent back the way you would roll back a service.",
        },
      ],
      labs: [
        "Build a single-agent system with a real tool surface, then break it deliberately and instrument it until the failure is visible in a trace.",
        "Stand up retrieval over a messy document set, measure it against a held-out question set, and quantify what each chunking change actually bought.",
        "Serve a model on GPU, profile it, and work through the batching and memory trade-offs until the latency budget is met.",
        "Add guardrails and a human-in-the-loop checkpoint to an agent that has write access to something, and defend the design.",
        "Take a working agent through a deployment, a regression, and a rollback.",
      ],
      audience: [
        "ML and AI engineers moving from model work into systems that run unattended",
        "Backend and platform engineers who have been handed an agent to productionise",
        "Data scientists who can build a prototype and need the operational half",
        "Solutions architects designing agentic systems for other teams to run",
      ],
      prerequisites: [
        "Comfortable writing Python — you should be able to read and modify an unfamiliar module without help",
        "Working knowledge of REST APIs and JSON",
        "Some exposure to LLMs: prompting, context windows, and what an embedding is",
        "Basic Linux and containers. No prior GPU or CUDA experience is assumed",
      ],
      exam: {
        code: "NCP-AAI",
        format: "Proctored, delivered online",
        note: "NVIDIA's certification program is newer and moves faster than the Red Hat and Cisco tracks, so exam length, delivery, and objective weighting are worth confirming on NVIDIA's own certification page before you book. This course is built around the competencies the credential covers rather than a fixed question count.",
      },
      faqs: [
        {
          q: "Where can I get NVIDIA Agentic AI certification training?",
          a: "Nrdyn offers NVIDIA-Certified Professional: Agentic AI (NCP-AAI) training: a hands-on program on building, deploying, and operating agentic AI systems on NVIDIA's stack, taught by engineers who deploy agents in production. It runs as roughly 32 hours of live instruction with self-paced labs, online or onsite.",
        },
        {
          q: "Do I need a GPU of my own to take this course?",
          a: "No. The labs run on provisioned GPU environments, so you do not need local hardware. If you do have a GPU workstation you are welcome to use it, and the serving and profiling exercises will run there without modification.",
        },
        {
          q: "How is this different from a general prompt-engineering course?",
          a: "Prompt engineering is one lesson here rather than the subject. The course is about the system around the model: tool design, retrieval, evaluation, serving, guardrails, tracing, and rollback. It assumes you can already get a useful answer out of a model and starts from the problem of getting a reliable one, repeatedly, without watching it.",
        },
      ],
      schema: {
        name: "NVIDIA-Certified Professional: Agentic AI (NCP-AAI) Training",
        description:
          "Training for the NVIDIA-Certified Professional: Agentic AI (NCP-AAI) certification: building, deploying, and operating agentic AI systems on NVIDIA's stack.",
        workload: "PT32H",
      },
    },
  },
  {
    id: "rhcsa",
    category: "redhat",
    badge: "Red Hat",
    title: "RHCSA Certification Training (EX200)",
    summary:
      "The best RHCSA prep is hands-on. Our EX200 course drills Linux administration, storage, users, services, and SELinux with exam-style labs.",
    meta: [
      { label: "Level", value: "Beginner–Intermediate" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Exam", value: "EX200" },
    ],
    detail: {
      metaTitle: "RHCSA Certification Training (EX200) — Nrdyn",
      shortName: "RHCSA",
      metaDescription:
        "Hands-on RHCSA training for the EX200 performance exam: storage, users, services, networking, SELinux, and containers, drilled on a live system.",
      keywords:
        "RHCSA certification training, EX200 course, Red Hat Certified System Administrator training, RHCSA exam prep, Linux administration course",
      headingLead: "RHCSA certification",
      headingAccent: "training.",
      lede: "EX200 is a performance exam. There are no multiple-choice questions to eliminate and no partial credit for knowing the theory — you are put in front of a system with a list of tasks and a clock. This course is shaped accordingly: you spend the time at a prompt, not in slides.",
      vendor: "Red Hat",
      objectives: [
        {
          name: "Essential tools",
          blurb:
            "Shell fundamentals, redirection and pipes, grep and regular expressions, file transfer, archiving, permissions, and getting real answers out of man pages under time pressure.",
        },
        {
          name: "Shell scripting",
          blurb:
            "Simple scripts with conditionals and loops, processing command output, and accepting input — enough to automate the repetitive half of an administrator's day.",
        },
        {
          name: "Operating running systems",
          blurb:
            "Boot, reboot, and target selection, interrupting the boot process to reach a root shell, process management and signals, tuning profiles, and reading journal and log output to find out what actually happened.",
        },
        {
          name: "Local storage and file systems",
          blurb:
            "Partitioning, physical volumes, volume groups and logical volumes, resizing, creating and mounting file systems, persistent mounts by UUID, swap, and set-GID directories and ACLs.",
        },
        {
          name: "Deploying and maintaining systems",
          blurb:
            "Scheduling with at and cron, enabling and disabling services at boot, configuring time, updating the kernel safely, and installing and managing packages and repositories.",
        },
        {
          name: "Networking",
          blurb:
            "IPv4 and IPv6 addressing, hostname resolution, static and dynamic configuration that survives a reboot, and configuring firewall rules with firewalld.",
        },
        {
          name: "Users and groups",
          blurb:
            "Creating and modifying local accounts and groups, password ageing, supplementary group membership, and configuring superuser access.",
        },
        {
          name: "Security",
          blurb:
            "SELinux enforcing and permissive modes, file contexts and booleans, restoring contexts after a move, and diagnosing a denial from the audit log rather than reflexively disabling SELinux.",
        },
        {
          name: "Containers",
          blurb:
            "Finding and running container images, managing them as an unprivileged user, persistent storage for containers, and running a container as a systemd service that starts at boot.",
        },
      ],
      labs: [
        "Rebuild a broken boot: no root password, a bad fstab entry, and a system that will not reach a login prompt.",
        "Build LVM storage from raw disks, extend it under load, and make every mount survive a reboot.",
        "Take an SELinux denial from a service that will not start and resolve it by context and boolean rather than by turning SELinux off.",
        "Configure networking and firewalld to a written spec, then verify from another host.",
        "Run a container as a rootless systemd service, with persistent storage, that comes back after a reboot.",
        "Full timed mock: an exam-shaped task list on a clean system, marked the way the exam marks it — did the system end up in the required state.",
      ],
      audience: [
        "Administrators new to Red Hat Enterprise Linux who need the credential formally recognised",
        "Windows or general IT staff moving to Linux",
        "Developers who deploy to RHEL and are tired of being blocked on someone else",
        "Anyone planning to sit RHCE, which requires RHCSA first",
      ],
      prerequisites: [
        "No Linux certification required",
        "You should be comfortable at a command line and able to edit a file in a terminal editor",
        "Basic networking vocabulary: IP address, subnet, gateway, DNS",
        "A willingness to work on a live system rather than watch one",
      ],
      exam: {
        code: "EX200",
        format: "Performance-based, on a live system. No multiple choice.",
        length: "Approximately 3 hours",
        note: "Marking is on the end state of the system, not on how you got there — any method that leaves the machine correct and persistent across a reboot scores. Confirm current length, delivery options, and pricing on Red Hat's own EX200 page before booking.",
      },
      faqs: [
        {
          q: "What is the best RHCSA training course?",
          a: "The best RHCSA training is hands-on and exam-aligned. Nrdyn's RHCSA course (EX200) is taught by working Linux engineers using exam-style labs covering administration, storage, users, services, and SELinux, so you practice the exact tasks the performance exam tests rather than reading about them.",
        },
        {
          q: "How long does it take to prepare for the RHCSA?",
          a: "This course is about 40 hours of instruction and labs. Most people spread that over four to six weeks alongside a job, and add practice time on their own system. Prior Linux experience shortens it; coming from Windows administration usually lengthens it.",
        },
        {
          q: "Do I need to know Linux before starting?",
          a: "You need to be comfortable at a command line and able to edit a file in a terminal editor. You do not need prior Red Hat experience or any certification. The course starts from the essential tools domain and builds from there.",
        },
        {
          q: "Is RHCSA required before RHCE?",
          a: "Yes. Red Hat requires a current RHCSA to earn the RHCE credential, so RHCSA is the first step for anyone targeting the Ansible-focused EX294 exam.",
        },
      ],
      schema: {
        name: "RHCSA Certification Training (EX200)",
        description:
          "Hands-on Red Hat Certified System Administrator training covering Linux administration, storage, users, services, and SELinux, with exam-style labs.",
        workload: "PT40H",
      },
    },
  },
  {
    id: "rhce",
    category: "redhat",
    badge: "Red Hat",
    title: "RHCE Training Course (EX294)",
    summary:
      "Become a Red Hat Certified Engineer with automation at the core: Ansible, advanced administration, and the EX294 performance exam.",
    meta: [
      { label: "Level", value: "Intermediate" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Exam", value: "EX294" },
    ],
    detail: {
      metaTitle: "RHCE Training Course (EX294) — Nrdyn",
      shortName: "RHCE",
      metaDescription:
        "RHCE training for the EX294 exam: Ansible playbooks, roles, collections, vault, and automating the RHCSA task set across managed nodes.",
      keywords:
        "RHCE training course, EX294 certification, Red Hat Certified Engineer training, Ansible automation exam prep, RHCE Ansible course",
      headingLead: "RHCE training",
      headingAccent: "course.",
      lede: "EX294 is the exam where Red Hat stops asking whether you can administer a system and starts asking whether you can automate administering many. Everything you did by hand for RHCSA, you now write once and run against an inventory — correctly, idempotently, and inside the exam's time.",
      vendor: "Red Hat",
      objectives: [
        {
          name: "RHCSA-level tasks, automated",
          blurb:
            "The exam assumes everything RHCSA covered and asks for it through Ansible instead: storage, users, services, scheduled jobs, firewall, and SELinux, expressed as tasks rather than commands.",
        },
        {
          name: "Ansible core components",
          blurb:
            "Inventories static and dynamic, configuration precedence, connection plugins, privilege escalation, and knowing which of the several places a setting can come from actually won.",
        },
        {
          name: "Control node and managed nodes",
          blurb:
            "Installing and configuring the control node, preparing managed nodes for key-based access and escalation, and building an inventory with groups and group variables that will not surprise you later.",
        },
        {
          name: "Plays and playbooks",
          blurb:
            "Task structure, variables and facts, loops, conditionals, handlers, blocks with rescue and always, tags, and error handling — plus writing for idempotence rather than merely arriving at the right state once.",
        },
        {
          name: "Roles and content collections",
          blurb:
            "Writing roles, consuming roles from Ansible Galaxy and from certified collections, role dependencies, and structuring a project so a play stays readable at scale.",
        },
        {
          name: "Content management",
          blurb:
            "Jinja2 templating, parsing and generating files, Ansible Vault for secrets and vault files in a playbook run, and managing content that differs per host or per group.",
        },
      ],
      labs: [
        "Build a control node and four managed nodes from scratch, with key-based access and escalation, and prove connectivity across the inventory.",
        "Convert a written runbook into an idempotent playbook, then run it twice and show the second run changed nothing.",
        "Refactor a sprawling playbook into roles, with a collection dependency and per-group variables.",
        "Template a configuration file that differs per host, driven from facts, and drive a handler off the result.",
        "Encrypt secrets with Vault and run a playbook that consumes them without ever writing them to disk in the clear.",
        "Timed mock: an exam-shaped set of automation requirements against a fresh inventory.",
      ],
      audience: [
        "RHCSA holders taking the next step in the Red Hat track",
        "System administrators whose environments have outgrown manual work",
        "DevOps and platform engineers standardising configuration across fleets",
        "Anyone maintaining Ansible someone else wrote and wanting to do it deliberately",
      ],
      prerequisites: [
        "A current RHCSA — Red Hat requires it to award the RHCE credential",
        "Comfortable administering RHEL from the command line",
        "Some YAML exposure helps, though the course covers what is needed",
        "No prior Ansible experience assumed",
      ],
      exam: {
        code: "EX294",
        format: "Performance-based, on live systems. No multiple choice.",
        length: "Approximately 4 hours",
        note: "Marked on the resulting state of the managed nodes, so a playbook that works is a playbook that scores. A current RHCSA is required for the RHCE credential to be issued. Confirm current details on Red Hat's own EX294 page before booking.",
      },
      faqs: [
        {
          q: "Do I need RHCSA before taking the RHCE exam?",
          a: "Yes. Red Hat issues the RHCE credential only to candidates with a current RHCSA. You can sit EX294 in either order in practice, but the credential is not awarded until the RHCSA is in place, and the exam assumes RHCSA-level skill throughout.",
        },
        {
          q: "How much Ansible do I need to know beforehand?",
          a: "None. The course starts from inventories and the control node and builds to roles, collections, and Vault. What it does assume is that you already know how to do the underlying administration by hand, because the exam asks you to automate exactly that.",
        },
        {
          q: "Is RHCE just an Ansible exam?",
          a: "Effectively, yes — since Red Hat rebuilt it around EX294, automation with Ansible is the subject. The tasks are still system administration tasks, but you are graded on expressing them as playbooks that run correctly against an inventory.",
        },
      ],
      schema: {
        name: "RHCE Training Course (EX294)",
        description:
          "Red Hat Certified Engineer training focused on automation with Ansible, advanced system administration, and the EX294 performance exam.",
        workload: "PT40H",
      },
    },
  },
  {
    id: "ansible",
    category: "redhat",
    badge: "Automation",
    title: "Red Hat Ansible Automation Training",
    summary:
      "Practical Ansible from playbooks to roles and inventories, with automation patterns for real infrastructure at scale.",
    meta: [
      { label: "Level", value: "Beginner–Intermediate" },
      { label: "Workload", value: "~24 hrs" },
      { label: "Labs", value: "Hands-on" },
    ],
    detail: {
      metaTitle: "Red Hat Ansible Automation Training — Nrdyn",
      shortName: "Ansible automation",
      metaDescription:
        "Practical Ansible training: inventories, playbooks, roles, templating, and Vault, with automation patterns for real infrastructure at scale.",
      keywords:
        "Red Hat Ansible training, Ansible automation course, Ansible playbooks training, infrastructure automation course, Ansible roles and collections",
      headingLead: "Red Hat Ansible",
      headingAccent: "automation training.",
      lede: "This is the Ansible course for people with infrastructure to automate and no exam to sit. It is the automation half of the RHCE syllabus, taken at its own pace and pointed at your environment rather than at a task list — shorter than RHCE, and with no RHCSA prerequisite.",
      vendor: "Red Hat",
      objectives: [
        {
          name: "Inventories and the control node",
          blurb:
            "Setting up a control node, preparing managed hosts, static and dynamic inventories, groups and group variables, and understanding configuration precedence well enough to debug it.",
        },
        {
          name: "Playbooks that are safe to re-run",
          blurb:
            "Task structure, modules against shell commands, variables and facts, loops and conditionals, handlers, and idempotence as a design goal rather than an accident.",
        },
        {
          name: "Roles and reuse",
          blurb:
            "Writing roles, the role directory layout and why it is shaped that way, defaults against vars, dependencies, and consuming community and certified collections without inheriting their problems.",
        },
        {
          name: "Templating and file management",
          blurb:
            "Jinja2 templates, filters, generating configuration that differs per host or per environment, and managing files whose content is derived rather than fixed.",
        },
        {
          name: "Secrets and sensitive data",
          blurb:
            "Ansible Vault, encrypting variables against encrypting whole files, keeping secrets out of logs and out of version control, and integrating vault passwords into an automated run.",
        },
        {
          name: "Patterns at scale",
          blurb:
            "Structuring a repository multiple teams can work in, tags and limits for surgical runs, check mode and diff before you commit to a change, rolling updates across a fleet, and error handling that fails a run rather than half-applying it.",
        },
      ],
      labs: [
        "Bring an unmanaged set of hosts under Ansible from nothing: access, inventory, and a first playbook.",
        "Take a manual runbook and convert it, then prove idempotence by running it twice.",
        "Refactor into roles and pull one dependency from a collection.",
        "Template a per-environment configuration from group variables and trigger a service restart through a handler.",
        "Encrypt credentials with Vault and consume them in an automated run.",
        "Perform a rolling change across a fleet with check mode first, then a limited run, then the full one.",
      ],
      audience: [
        "System and platform engineers with more hosts than time",
        "Teams standardising configuration that currently lives in people's heads",
        "Developers who want repeatable environments without becoming administrators",
        "RHCE candidates who want the automation material before committing to the exam",
      ],
      prerequisites: [
        "Comfortable on a Linux command line",
        "Able to edit files in a terminal editor and read YAML",
        "Some idea of what you would like to automate — the labs work better against a real problem",
        "No RHCSA and no prior Ansible experience required",
      ],
      exam: {
        format: "No exam. This is a skills course.",
        note: "There is no certification attached to this track. If a credential is the goal, the RHCE course covers this material against the EX294 exam objectives and adds the exam-shaped practice — this course is the same automation content without the exam constraints, and without the RHCSA prerequisite.",
      },
      faqs: [
        {
          q: "How is this different from the RHCE course?",
          a: "The material overlaps heavily, but this course has no exam to serve. It is shorter, spends its time on patterns for real environments rather than exam-shaped tasks, and has no RHCSA prerequisite. Take RHCE if you want the credential; take this if you want the capability.",
        },
        {
          q: "Do I need a Red Hat subscription to follow along?",
          a: "No. The labs run on provisioned environments. Ansible itself is not tied to RHEL, and the patterns taught here apply to any Linux fleet you manage.",
        },
        {
          q: "Can this be run against our own infrastructure?",
          a: "Yes, when delivered onsite or as a private cohort. Working against your own inventory is usually where the course earns its keep, because the interesting problems are always the ones specific to an environment.",
        },
      ],
      schema: {
        name: "Red Hat Ansible Automation Training",
        description:
          "Practical Ansible training: playbooks, roles, inventories, and automation patterns for real infrastructure at scale.",
        workload: "PT24H",
      },
    },
  },
  {
    id: "ccna",
    category: "network",
    badge: "Cisco",
    title: "CCNA Certification Training (200-301)",
    summary:
      "Cisco CCNA covering networking fundamentals, IP connectivity, security, and automation. Most learners certify in 8–12 weeks.",
    meta: [
      { label: "Level", value: "Beginner–Intermediate" },
      { label: "Workload", value: "~60 hrs" },
      { label: "Exam", value: "200-301" },
    ],
    detail: {
      metaTitle: "CCNA Certification Training (200-301) — Nrdyn",
      shortName: "CCNA",
      metaDescription:
        "CCNA 200-301 training across all six exam domains, with lab time on real topologies: routing, switching, IP services, security, and automation.",
      keywords:
        "CCNA certification training, CCNA 200-301 course, Cisco CCNA exam prep, networking certification training, CCNA labs",
      headingLead: "CCNA certification",
      headingAccent: "training.",
      lede: "CCNA is the widest exam on this page: six domains, from how a frame crosses a switch to how a script talks to a controller. The course follows Cisco's published blueprint domain by domain, and every one of them gets lab time, because the exam asks you to configure and troubleshoot rather than recite.",
      vendor: "Cisco",
      objectives: [
        {
          name: "Network fundamentals — 20%",
          blurb:
            "Roles of routers, switches, and endpoints; cabling and interface types; TCP and UDP; IPv4 and IPv6 addressing and subnetting done quickly enough to be useful; wireless principles; virtualisation and switching concepts.",
        },
        {
          name: "Network access — 20%",
          blurb:
            "VLANs across multiple switches, trunking, spanning tree, EtherChannel, and wireless: WLC architecture, AP modes, and the management access paths.",
        },
        {
          name: "IP connectivity — 25%",
          blurb:
            "Reading a routing table and knowing why a route was chosen, static routing for IPv4 and IPv6, single-area OSPFv2, and first-hop redundancy. The largest domain, and the one where troubleshooting practice pays back most.",
        },
        {
          name: "IP services — 10%",
          blurb:
            "NAT, NTP, DHCP and DNS in an operational role, SNMP, syslog, QoS concepts, SSH access, and TFTP and FTP in a network-management context.",
        },
        {
          name: "Security fundamentals — 15%",
          blurb:
            "Threats and mitigation, AAA concepts, password policy, access control lists, layer 2 security features, wireless security protocols, and configuring a WLAN with WPA2 PSK through the GUI.",
        },
        {
          name: "Automation and programmability — 10%",
          blurb:
            "How automation changes network management, controller-based and software-defined architectures, REST APIs, JSON interpretation, and configuration management concepts including Ansible and Terraform.",
        },
      ],
      labs: [
        "Build a multi-switch VLAN and trunking topology, then break spanning tree and work out what happened from the switches rather than the diagram.",
        "Configure single-area OSPF across several routers and trace a path packet by packet.",
        "Implement NAT and DHCP for a small site, then troubleshoot a client that gets an address but no internet.",
        "Write access control lists to a written policy and verify them from both directions.",
        "Configure a WLAN with WPA2 PSK through a wireless controller.",
        "Query a network device over a REST API and parse the JSON — the automation domain, done rather than described.",
        "Timed troubleshooting sets: a topology with a fault, on the clock.",
      ],
      audience: [
        "Anyone entering networking who wants the recognised first credential",
        "Help desk and IT support staff moving toward infrastructure",
        "System administrators who keep hitting problems that turn out to be the network",
        "Security and cloud engineers who need networking to be solid ground",
      ],
      prerequisites: [
        "No prerequisites. Cisco sets none for 200-301",
        "Comfort with computers and basic IT concepts",
        "Binary arithmetic helps for subnetting, and the course covers it if it does not",
        "Around 60 hours of instruction and labs, plus your own practice time",
      ],
      exam: {
        code: "200-301",
        format: "Multiple choice, drag and drop, and simulation items",
        length: "Approximately 120 minutes",
        note: "The exam is not adaptive, but you cannot return to a question once answered, so pacing matters more than on most exams. Cisco refreshes the 200-301 blueprint periodically — check Cisco's own exam page for the current version and domain weights before booking.",
      },
      faqs: [
        {
          q: "How long does it take to get CCNA certified?",
          a: "Most candidates take 8 to 12 weeks to prepare for the CCNA 200-301 exam with consistent study. Nrdyn's CCNA course delivers roughly 60 hours of instruction plus labs, and learners with networking experience often move faster.",
        },
        {
          q: "Do I need to buy Cisco hardware to practise?",
          a: "No. The labs run on provisioned virtual topologies, which is how most people prepare now. Physical gear is enjoyable and entirely optional — the exam's simulation items are configured through a CLI that behaves the same either way.",
        },
        {
          q: "Are there prerequisites for the CCNA exam?",
          a: "Cisco sets none. In practice, candidates who are comfortable with binary arithmetic and general IT concepts have an easier time with the subnetting and fundamentals domains, and the course covers both from the start.",
        },
        {
          q: "Does CCNA still matter with everything moving to cloud?",
          a: "The addressing, routing, and segmentation concepts CCNA teaches are exactly what a cloud VPC, a subnet, and a security group are built from. Cloud did not remove the network; it moved the configuration surface. The 200-301 blueprint reflects that with its own automation and programmability domain.",
        },
      ],
      schema: {
        name: "CCNA Certification Training (200-301)",
        description:
          "Cisco Certified Network Associate training covering networking fundamentals, IP connectivity, security, and automation for the 200-301 exam.",
        workload: "PT60H",
      },
    },
  },
  {
    id: "aws-saa",
    category: "cloud",
    badge: "AWS",
    title: "AWS Solutions Architect Associate (SAA-C03)",
    summary:
      "One of the most in-demand cloud certs. Core AWS services, well-architected design, security, and cost optimization with hands-on labs.",
    meta: [
      { label: "Level", value: "Intermediate" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Exam", value: "SAA-C03" },
    ],
    detail: {
      metaTitle: "AWS Solutions Architect Associate Course (SAA-C03) — Nrdyn",
      shortName: "AWS Solutions Architect",
      metaDescription:
        "SAA-C03 training across all four exam domains: secure, resilient, high-performing, and cost-optimised architecture, with hands-on AWS labs.",
      keywords:
        "AWS Solutions Architect Associate course, SAA-C03 training, AWS certification training, AWS architecture course, AWS exam prep",
      headingLead: "AWS Solutions Architect",
      headingAccent: "Associate course.",
      lede: "SAA-C03 is a judgement exam. The questions rarely have one correct service and three absurd ones — they have three services that would work and ask which is right given a constraint buried in the scenario. That is a skill you build by making the trade-offs yourself, which is what the lab time here is for.",
      vendor: "Amazon Web Services",
      objectives: [
        {
          name: "Design secure architectures — 30%",
          blurb:
            "IAM users, roles, and policies and when each is the right answer; federated access; VPC design, security groups, and network ACLs; encryption at rest and in transit; secrets handling; and the difference between what is secure and what merely looks it on a diagram.",
        },
        {
          name: "Design resilient architectures — 26%",
          blurb:
            "Multi-AZ against multi-region, decoupling with queues and notifications, load balancing and auto scaling, backup and restore strategies, RTO and RPO as design inputs, and choosing a storage or database service against a durability requirement.",
        },
        {
          name: "Design high-performing architectures — 24%",
          blurb:
            "Selecting compute for a workload, storage performance characteristics, caching layers, read replicas, content delivery, and the network paths that determine whether a design meets its latency budget.",
        },
        {
          name: "Design cost-optimised architectures — 20%",
          blurb:
            "Instance purchasing models, storage classes and lifecycle policies, data transfer costs — the ones that surprise people — right-sizing, and the monitoring needed to know a design is costing what you predicted.",
        },
      ],
      labs: [
        "Build a VPC from scratch: subnets across availability zones, routing, gateways, and security groups, then prove what can and cannot reach what.",
        "Design an IAM policy to a least-privilege requirement, then test that it permits exactly the intended actions and nothing more.",
        "Stand up a load-balanced, auto-scaled application and fail an availability zone.",
        "Take a working single-region design and produce two options for a stated RTO and RPO, with the cost difference stated.",
        "Add a caching layer and measure what it actually changed.",
        "Cost teardown: review an architecture, find the data transfer and storage class problems, and quantify the fix.",
      ],
      audience: [
        "Engineers and administrators moving into cloud architecture",
        "Developers who deploy on AWS and want to design as well as consume",
        "System and network engineers mapping familiar concepts onto AWS",
        "Consultants and technical leads who need the credential recognised by clients",
      ],
      prerequisites: [
        "AWS recommends roughly a year of hands-on AWS experience; the course is workable with less if you have general infrastructure background",
        "Familiarity with networking basics — subnets, routing, firewalls",
        "Comfort with a command line and with reading JSON",
        "No prior AWS certification required",
      ],
      exam: {
        code: "SAA-C03",
        format: "Multiple choice and multiple response",
        length: "65 questions, approximately 130 minutes",
        note: "Scored 100–1000 with a pass mark of 720, and 15 of the 65 questions are unscored trial items you cannot identify. Scenario length is the real constraint — pacing practice matters. Check the AWS certification page for the current exam version before booking.",
      },
      faqs: [
        {
          q: "Is the AWS Solutions Architect course worth it?",
          a: "Yes. The AWS Solutions Architect Associate is one of the most in-demand cloud certifications, and it maps directly to real architecture work. Nrdyn's SAA-C03 course pairs exam prep with hands-on AWS labs so the credential reflects skills you can apply immediately.",
        },
        {
          q: "Should I take the Cloud Practitioner exam first?",
          a: "It is optional and AWS requires nothing before SAA-C03. If you already work with infrastructure, going straight to the Associate is usually the better use of your time. Cloud Practitioner is more useful for people who need cloud vocabulary before they need cloud architecture.",
        },
        {
          q: "Will the labs cost me money on my own AWS account?",
          a: "The labs run on provisioned environments, so no personal account is required. If you prefer to work in your own account, the exercises are written to stay inside free-tier-eligible services wherever the service selection allows it, and the cost-optimisation module tells you exactly which resources to tear down.",
        },
        {
          q: "How does this compare to the GCP track?",
          a: "The architectural thinking transfers almost completely; the service names and the defaults do not. If your organisation is on AWS, take this one. If you are choosing between clouds or work across both, taking either course first makes the second noticeably faster.",
        },
      ],
      schema: {
        name: "AWS Solutions Architect Associate Course (SAA-C03)",
        description:
          "AWS Certified Solutions Architect Associate training covering core AWS services, well-architected design, security, and cost optimization.",
        workload: "PT40H",
      },
    },
  },
  {
    id: "gcp",
    category: "cloud",
    badge: "Google Cloud",
    title: "GCP Certification Training",
    summary:
      "Google Cloud prep spanning Associate Cloud Engineer and Professional Cloud Architect tracks, with hands-on labs on real GCP projects.",
    meta: [
      { label: "Level", value: "Beginner–Advanced" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Tracks", value: "ACE + PCA" },
    ],
    detail: {
      metaTitle: "GCP Certification Training — ACE & PCA — Nrdyn",
      shortName: "Google Cloud",
      metaDescription:
        "Google Cloud certification training across the Associate Cloud Engineer and Professional Cloud Architect tracks, with hands-on labs on real projects.",
      keywords:
        "GCP certification training, Google Cloud training course, Associate Cloud Engineer training, Professional Cloud Architect course, GCP exam prep",
      headingLead: "Google Cloud",
      headingAccent: "certification training.",
      lede: "Two credentials, one course. Associate Cloud Engineer is about operating Google Cloud correctly; Professional Cloud Architect is about deciding what should be built. They share a foundation, so the course teaches that foundation once and then splits — you can stop at ACE, or carry straight on.",
      vendor: "Google Cloud",
      objectives: [
        {
          name: "ACE — Setting up a cloud solution environment",
          blurb:
            "Projects and the resource hierarchy, billing configuration, enabling APIs, installing and configuring the SDK, and the organisational structure decisions that are painful to change later.",
        },
        {
          name: "ACE — Planning and configuring a solution",
          blurb:
            "Planning compute, storage, and network resources; using the pricing calculator before rather than after; and choosing between Compute Engine, GKE, Cloud Run, and Cloud Functions for a given workload.",
        },
        {
          name: "ACE — Deploying and implementing",
          blurb:
            "Deploying to each compute option, configuring networking and load balancing, managed instance groups, data storage services, and deployment through infrastructure as code.",
        },
        {
          name: "ACE — Operations and access",
          blurb:
            "Cloud Monitoring, Logging, and Error Reporting; managing running resources; IAM roles and service accounts; and viewing audit logs to answer who changed what.",
        },
        {
          name: "PCA — Designing and planning architecture",
          blurb:
            "Turning business requirements into technical ones, designing for compliance and for cost, migration planning, and defining success criteria a design can actually be measured against.",
        },
        {
          name: "PCA — Security, reliability, and operations",
          blurb:
            "Designing for security and compliance, reliability and disaster recovery, analysing and optimising technical and business processes, managing implementation, and the operational reality of running what you designed.",
        },
      ],
      labs: [
        "Set up a project hierarchy, billing, and IAM the way an organisation should, then audit it as if you had inherited it.",
        "Deploy the same application to Compute Engine, GKE, and Cloud Run, and argue for one of them against a stated constraint.",
        "Build a VPC with subnets, firewall rules, and load balancing, then verify reachability against the intent.",
        "Configure monitoring, logging, and alerting until a deliberately induced failure surfaces without anyone looking for it.",
        "Deploy infrastructure as code and change it through the same path.",
        "PCA case study: take a written business scenario end to end into an architecture, with the trade-offs and the costs stated.",
      ],
      audience: [
        "Engineers new to Google Cloud, whether or not another cloud is already familiar",
        "Administrators and developers who need ACE as a formal baseline",
        "Architects targeting PCA, which is a design exam rather than a service-recall one",
        "Teams standardising on Google Cloud who need everyone at the same level",
      ],
      prerequisites: [
        "Google recommends around six months of hands-on Google Cloud experience for ACE, and more for PCA",
        "General infrastructure background: compute, storage, networking",
        "Comfort with a command line; some familiarity with containers helps for the GKE material",
        "No prior Google Cloud certification required",
      ],
      exam: {
        format: "Two separate exams: Associate Cloud Engineer and Professional Cloud Architect",
        note: "ACE and PCA are booked and sat independently, and neither requires the other, though most people take ACE first. PCA includes case studies published in advance — reading them beforehand is part of preparing, and the course treats them that way. Confirm current format, length, and pricing on Google Cloud's certification pages before booking.",
      },
      faqs: [
        {
          q: "Should I take Associate Cloud Engineer or Professional Cloud Architect first?",
          a: "Most people take ACE first. It establishes the platform vocabulary and the operational skills PCA assumes, and it is a shorter path to a credential. If you already architect on another cloud and have real Google Cloud exposure, going straight to PCA is reasonable — but PCA is a design exam, and it is unforgiving about platform specifics.",
        },
        {
          q: "Does this course cover both certifications?",
          a: "Yes. The shared foundation is taught once, then the material splits into the ACE operational track and the PCA design track. You can stop after ACE or continue; the roughly 40 hours covers both paths.",
        },
        {
          q: "Do I need Google Cloud experience before starting?",
          a: "Google recommends around six months of hands-on experience for ACE. The course is workable with less if you have general infrastructure background, though you should expect to put in extra lab time on the compute and networking material.",
        },
        {
          q: "How does this compare to the AWS track?",
          a: "The architectural reasoning transfers almost entirely; the service names, the defaults, and the resource hierarchy do not. Google Cloud's project and folder model in particular has no direct AWS equivalent and catches people out. Taking either course first makes the second noticeably faster.",
        },
      ],
      schema: {
        name: "GCP Certification Training",
        description:
          "Google Cloud certification training spanning Associate Cloud Engineer and Professional Cloud Architect tracks with hands-on labs.",
        workload: "PT40H",
      },
    },
  },
];

export function courseById(id: string) {
  return COURSES.find((c) => c.id === id);
}

/** Where a course lives. Falls back to the hub anchor until its page is
 *  written — the one place that rule is expressed, rather than three. The hub
 *  is training's home, so this is "/rhcsa" on training.nrdyn.com and
 *  "/training/rhcsa" on nrdyn.com while it borrows the pages. */
export function courseHref(course: Course) {
  return course.detail ? ownPath("training", `/${course.id}`) : ownPath("training", `/#${course.id}`);
}

/**
 * The Course JSON-LD node, built once for both the hub and the course's own
 * page. They each hand-rolled it before, which meant the `offers` line both
 * files' comments promise to add "the day real prices exist" would have had to
 * be added twice, correctly, in lockstep.
 *
 * No `offers` today: Course Info requires price and priceCurrency, there is no
 * public pricing, and a priceless Offer earns a "Missing field price" error
 * instead of the enhancement. Without it these stay fully eligible for the
 * Course carousel, which needs only name plus the description, provider and
 * url already here.
 */
export function courseSchemaNode(course: Course, opts: { withId?: boolean } = {}) {
  const url = `${SITE}${courseHref(course)}`;
  return {
    "@type": "Course",
    ...(opts.withId ? { "@id": `${url}#course` } : {}),
    name: course.detail?.schema.name ?? course.title,
    description: course.detail?.schema.description ?? course.summary,
    url,
    provider: { "@id": ORG_ID },
    ...(course.detail
      ? {
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: ["online", "onsite"],
            courseWorkload: course.detail.schema.workload,
          },
        }
      : {}),
  };
}
