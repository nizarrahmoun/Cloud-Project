# Contributing to CloudPics

Merci de votre intérêt pour contribuer à CloudPics ! 🎉

## Comment Contribuer

### Signaler un Bug 🐛

1. Vérifier que le bug n'a pas déjà été signalé dans les [Issues](https://github.com/your-repo/cloudpics/issues)
2. Créer une nouvelle issue avec le label `bug`
3. Inclure:
   - Description claire du problème
   - Étapes pour reproduire
   - Comportement attendu vs actuel
   - Captures d'écran si applicable
   - Environnement (OS, navigateur, versions)

### Proposer une Nouvelle Fonctionnalité 💡

1. Créer une issue avec le label `enhancement`
2. Décrire:
   - Le problème que cela résout
   - La solution proposée
   - Des alternatives envisagées
   - Impact potentiel sur l'architecture

### Soumettre des Modifications 🔧

1. **Fork** le projet
2. **Créer une branche** pour votre fonctionnalité:
   ```bash
   git checkout -b feature/ma-fonctionnalite
   ```
3. **Committer** vos changements:
   ```bash
   git commit -m "feat: ajouter ma fonctionnalité"
   ```
4. **Pusher** vers votre fork:
   ```bash
   git push origin feature/ma-fonctionnalite
   ```
5. **Ouvrir une Pull Request**

## Standards de Code

### Conventions de Nommage

**JavaScript/React:**
- Variables/fonctions: `camelCase`
- Composants React: `PascalCase`
- Constantes: `UPPER_SNAKE_CASE`
- Fichiers: `kebab-case.js` ou `PascalCase.jsx`

**SQL:**
- Tables: `snake_case`
- Colonnes: `snake_case`

### Style de Code

- Utiliser ESLint (configuration fournie)
- Indentation: 2 espaces
- Pas de trailing spaces
- Toujours utiliser `const` ou `let` (jamais `var`)
- Préférer les arrow functions

### Commits

Suivre [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat`: Nouvelle fonctionnalité
- `fix`: Correction de bug
- `docs`: Documentation
- `style`: Formatage (ne change pas le code)
- `refactor`: Refactorisation
- `test`: Ajout/modification de tests
- `chore`: Tâches de maintenance

**Exemples:**
```
feat(upload): ajouter support des images WebP
fix(auth): corriger la validation du token
docs(readme): mettre à jour les instructions de déploiement
```

## Structure des Pull Requests

### Titre
```
<type>: Description courte
```

### Description
- Que fait ce PR ?
- Pourquoi est-ce nécessaire ?
- Comment l'avez-vous testé ?
- Screenshots (si applicable)
- Issue liée (si applicable)

### Checklist
- [ ] Le code compile sans erreur
- [ ] Les tests passent (si applicable)
- [ ] La documentation est à jour
- [ ] Le code suit les standards du projet
- [ ] Pas de credentials en dur
- [ ] Les dépendances sont à jour

## Tests

Avant de soumettre un PR:

```bash
# Backend
cd backend
npm run lint
npm test  # (si des tests existent)

# Frontend
cd frontend
npm run lint
npm run build  # Vérifier que le build fonctionne
```

## Documentation

Si vous ajoutez une nouvelle fonctionnalité:

1. **README.md**: Mettre à jour si nécessaire
2. **API.md**: Documenter les nouveaux endpoints
3. **ARCHITECTURE.md**: Documenter les changements d'architecture
4. **Code comments**: Commenter le code complexe

## Questions ?

- Ouvrir une issue avec le label `question`
- Consulter les [Discussions](https://github.com/your-repo/cloudpics/discussions)

## Code of Conduct

- Être respectueux et constructif
- Accepter les critiques constructives
- Focus sur ce qui est mieux pour la communauté

Merci de contribuer à CloudPics ! 🙏
