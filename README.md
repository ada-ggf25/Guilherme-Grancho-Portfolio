# Guilherme Grancho - Personal Web Portfolio

My personal website, live at [guilherme-grancho-portfolio.vercel.app](https://guilherme-grancho-portfolio.vercel.app/). It shows my news, papers and background, with a portrait made of particles that twelve famous equations can act on, and a version of Space Invaders built from the same particles.

## ✨ What is on the site

- **Home:** a short introduction, news, and papers with links to the text, code and videos.
- **Background:** education, research, teaching, industry, talks, awards, activities and certificates.
- **Portrait:** press an equation, beside the portrait or below it on phones, and it moves the particles of the picture.
- **Play:** a short game that opens from the top of the page.

Every page is static, works on phones and with a keyboard, and respects the reduced motion setting.

## 🛠️ Tech Stack

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![SCSS](https://img.shields.io/badge/SCSS-modules-CC6699?style=for-the-badge&logo=sass)

</div>

The portrait and the game are drawn on a canvas and the equations are written in MathML, so neither needs a library.

## 📁 Project Structure

```text
Guilherme-Grancho-Portfolio/
├── public/images/           # Portrait and paper figures
├── scripts/                 # Checks that CI runs
├── src/
│   ├── app/                 # Pages, metadata, icons and global styles
│   │   ├── page.tsx         # Home: introduction, news and papers
│   │   └── background/      # Education, research, teaching, industry, awards
│   ├── components/          # Interface, each with its own SCSS module
│   ├── content/             # Everything the site says (edit here)
│   ├── lib/
│   │   ├── portrait/        # Particle engine
│   │   │   └── laws/        # One file per equation
│   │   └── game/            # Space Invaders
│   └── types/               # Type declarations
├── CLAUDE.md                # Instructions for Claude Code
├── environment.yaml         # Conda environment (optional)
└── LICENSE                  # CC BY-NC 4.0
```

### Updating the content

- **News, papers and background:** edit `src/content/news.ts`, `papers.ts` and `background.ts`.
- **A new paper:** add its images to `public/images/papers` as `<slug>.webp` and `<slug>-thumb.webp` (960 × 720).
- **Every update:** change `lastUpdated` in `src/content/site.ts`.
- **A new equation:** add a file to `src/lib/portrait/laws`, list it in `laws/index.ts`, and describe it in `src/content/equations.ts`.

## 🔀 Workflow and releases

1. Work on a branch with [Conventional Commits](https://www.conventionalcommits.org/), and open a pull request into `Guilherme_Grancho_PRs`.
2. When the checks pass, merge it and open a pull request from `Guilherme_Grancho_PRs` into `main`.
3. Merging into `main` deploys the site on Vercel.
4. Tag the release on `main` with [Semantic Versioning](https://semver.org/), using the version in `package.json`, and describe it in the [releases](https://github.com/ada-ggf25/Guilherme-Grancho-Portfolio/releases).

On every pull request, GitHub Actions checks linting, formatting, American English and the build. A second workflow applies lint and formatting fixes and commits them to the branch, so pull before you continue working.

## 🚀 Getting Started

### Using Miniconda (recommended)

These steps ensure a reproducible Node runtime via Conda (Node and npm are provided by the Conda environment).

1. Install Miniconda (Linux)

   ```bash
   cd /tmp
   wget -qO miniconda.sh "https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh"
   bash miniconda.sh -u -b -p "$HOME/miniconda3"
   rm -f miniconda.sh
   ```

2. Initialize Conda for zsh and load it in your current shell

   ```bash
   "$HOME/miniconda3/bin/conda" init zsh
   source "$HOME/miniconda3/etc/profile.d/conda.sh"
   conda config --set auto_activate_base false
   ```

3. Create the environment from this repository’s file (uses conda-forge only)

   ```bash
   conda env create -f environment.yaml -y --override-channels \
     || conda env update -n "Guilherme-Grancho-Portfolio" -f environment.yaml --prune -y --override-channels
   ```

4. Activate the environment and install dependencies

   ```bash
   conda activate "Guilherme-Grancho-Portfolio"
   npm install
   ```

5. Start the development server
   ```bash
   npm run dev
   ```
   The website will be available at [http://localhost:3030](http://localhost:3030)

Notes:

- If you encounter Anaconda Terms of Service prompts, either accept them as instructed by Conda or use `--override-channels` to rely on conda-forge only.
- If a new shell does not recognize `conda`, add this to your `~/.zshrc`:
  ```bash
  source "$HOME/miniconda3/etc/profile.d/conda.sh"
  ```

### Prerequisites

- **Node.js** 20.9 or higher (provided by Conda environment)
- **npm** (provided by Conda environment)
- **Make** (for convenience commands)

### Installation (without Conda)

If you prefer not to use Conda, you can use your system Node.js:

1. **Clone the repository**

   ```bash
   git clone https://github.com/ada-ggf25/Guilherme-Grancho-Portfolio.git
   cd Guilherme-Grancho-Portfolio
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   ```

   The website will be available at [http://localhost:3030](http://localhost:3030)

### Development Options

- **With Turbo** (default, faster): `npm run dev`
- **Without Turbo**: `npm run dev:no-turbo`

### Build for Production

```bash
# Build the application
npm run build

# Start production server on http://localhost:3000
npm start
```

### Other Commands

```bash
# The checks that CI runs
npm run lint:check
npm run format:check
npm run check:american-english
npm run build

# Clean build artifacts (manual)
rm -rf .next out dist build coverage .nyc_output
```

### Using Makefile (optional)

This project includes a `Makefile` with convenient commands that automate the setup and common tasks. You can use these instead of the manual commands above:

**Quick start with Makefile:**

```bash
# 1. Install Miniconda (Linux)
make conda-install

# 2. Initialize Conda for zsh
make conda-init
# Restart your shell or run: source "$HOME/miniconda3/etc/profile.d/conda.sh"

# 3. Create the Conda environment (uses conda-forge only)
make env-create

# 4. Install npm dependencies
make npm-install

# 5. Start the development server
make dev
```

**Available Makefile commands:**

- `make help` - Show all available commands
- `make conda-install` - Install or update Miniconda
- `make conda-init` - Initialize Conda for zsh
- `make conda-accept-tos` - Accept Anaconda ToS (optional, if needed)
- `make env-create` - Create Conda environment from `environment.yaml`
- `make env-update` - Update existing environment
- `make env-remove` - Remove the environment
- `make env-info` - Show Conda info and environments
- `make env-activate` - Print activation command
- `make npm-install` - Install npm dependencies inside Conda env
- `make dev` - Run dev server inside Conda env
- `make dev-outside` - Run dev server using system Node
- `make build` - Build the project
- `make start` - Start production server
- `make lint` - Run linter
- `make clean` - Remove build artifacts
- `make doctor` - Show diagnostics (versions, files, etc.)

## 📄 License

Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0). See `LICENSE`.

## 📞 Contact & Profiles

- Email: [guilhermegranchopro@gmail.com](mailto:guilhermegranchopro@gmail.com)
- LinkedIn: [guilhermegrancho](https://www.linkedin.com/in/guilhermegrancho/)
- GitHub: [ada-ggf25](https://github.com/ada-ggf25)
- Google Scholar: [Guilherme Grancho](https://scholar.google.com/citations?user=lHeQn9gAAAAJ)
- YouTube: [GuilhermeGranchoPro](https://www.youtube.com/@GuilhermeGranchoPro)
- Website: [guilherme-grancho-portfolio.vercel.app](https://guilherme-grancho-portfolio.vercel.app/)
