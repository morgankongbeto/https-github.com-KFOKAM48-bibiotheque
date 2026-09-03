import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Lang = 'fr' | 'en';

const TRANSLATIONS: Record<Lang, Record<string, string>> = {
  fr: {
    // Brand
    'brand.name':       'KGT library',
    'brand.sub':        'Bibliothèque',

    // Nav
    'nav.books':        'Livres',
    'nav.users':        'Adhérents',
    'nav.reservations': 'Réservations',
    'nav.borrow':       'Emprunter',
    'nav.return':       'Retourner',
    'nav.greeting':     'Bonjour,',
    'nav.login':        'Connexion',
    'nav.logout':       'Déconnexion',

    // Home
    'home.badge':       'Bibliothèque-café · Gestion de livres',
    'home.title1':      "L'endroit",
    'home.title2':      'calme',
    'home.title3':      "qu'il vous fallait.",
    'home.subtitle':    "Un espace de savoir et de sérénité pour réviser, lire et travailler dans un silence vrai.",
    'home.cta.login':   'Connexion',
    'home.cta.catalog': 'Découvrir le catalogue',
    'home.visual.label':'Espace de savoir et de sérénité',
    'home.stat1.value': '12+',
    'home.stat1.label': 'Livres gérés',
    'home.stat2.value': '24/7',
    'home.stat2.label': 'Accès en ligne',

    // Login
    'login.brand':      'KGT library',
    'login.title':      'Connexion',
    'login.subtitle':   "Accédez à votre espace bibliothèque",
    'login.username':   "Nom d'utilisateur",
    'login.username.ph':'Votre identifiant',
    'login.username.hint': "Identifiant fourni par l'administrateur.",
    'login.password':   'Mot de passe',
    'login.password.ph':'Votre mot de passe',    'login.submit':     'Se connecter',
    'login.error':     "Nom d'utilisateur ou mot de passe incorrect.",


    // Books
    'books.title':      'Catalogue des livres',
    'books.subtitle':   'Gérer la collection de la bibliothèque.',
    'books.add':        '+ Ajouter un livre',
    'books.loading':    'Chargement des livres…',
    'books.retry':      'Réessayer',
    'books.empty':      'Aucun livre trouvé dans le catalogue.',
    'books.id':         'ID',
    'books.name':       'Titre',
    'books.author':     'Auteur',
    'books.genre':      'Genre',
    'books.copies':     'Exemplaires',
    'books.actions':    'Actions',
    'books.view':       'Voir',
    'books.edit':       'Modifier',
    'books.delete':     'Supprimer',

    // Create book
    'book.create.title':   'Ajouter un livre',
    'book.create.subtitle':'Enrichir le catalogue de la bibliothèque.',
    'book.name':           'Titre du livre',
    'book.name.ph':        'Ex : Le Petit Prince',
    'book.author':         'Auteur',
    'book.author.ph':      'Ex : Antoine de Saint-Exupéry',
    'book.genre':          'Genre',
    'book.genre.ph':       'Ex : Conte, Roman, Science-fiction…',
    'book.copies':         "Nombre d'exemplaires",
    'book.copies.ph':      '0',
    'book.save':           'Enregistrer',
    'book.cancel':         'Annuler',

    // Update book
    'book.update.title':   'Modifier un livre',
    'book.update.subtitle':'Mettre à jour les informations du livre.',

    // Book details
    'book.details.title':   'Historique des emprunts',
    'book.details.book':    'Livre',
    'book.details.loading': 'Chargement des détails…',
    'book.details.userId':  'ID Adhérent',
    'book.details.issue':   "Date d'emprunt",
    'book.details.return':  'Date de retour',
    'book.details.notReturned': 'Non retourné',

    // Users
    'users.title':      'Liste des adhérents',
    'users.subtitle':   'Gérer les utilisateurs de la bibliothèque.',
    'users.add':        '+ Ajouter un adhérent',
    'users.loading':    'Chargement des utilisateurs…',
    'users.empty':      'Aucun utilisateur trouvé.',
    'users.id':         'ID',
    'users.name':       'Nom',
    'users.username':   "Nom d'utilisateur",
    'users.role':       'Rôle',
    'users.history':    'Historique',
    'users.edit':       'Modifier',

    // Registration
    'user.create.title':    'Ajouter un adhérent',
    'user.create.subtitle': 'Créer un nouveau compte utilisateur.',
    'user.fullName':        'Nom complet',
    'user.fullName.ph':     'Ex : Marie Dupont',
    'user.username':        "Nom d'utilisateur",
    'user.username.ph':     'Ex : marie',
    'user.password':        'Mot de passe',
    'user.password.ph':     'Mot de passe sécurisé',
    'user.role':            'Rôle',
    'user.role.user':       'Utilisateur',
    'user.role.admin':      'Administrateur',
    'user.create.submit':   'Créer le compte',

    // Update user
    'user.update.title':    'Modifier un adhérent',
    'user.update.subtitle': "Mettre à jour les informations de l'utilisateur.",

    // User details
    'user.details.title':    'Historique des emprunts',
    'user.details.user':     'Adhérent',
    'user.details.bookId':   'ID Livre',

    // Borrow
    'borrow.title':      'Emprunter un livre',
    'borrow.subtitle':   'Livres disponibles dans la bibliothèque.',
    'borrow.loading':    'Chargement des livres…',
    'borrow.empty':      "Aucun livre disponible pour l'emprunt.",
    'borrow.submit':     'Emprunter',
    'borrow.success':    'Livre emprunté avec succès.',

    // Return
    'return.title':      'Retourner un livre',
    'return.subtitle':   'Livres empruntés en cours.',
    'return.loading':    'Chargement des livres…',
    'return.empty':      'Aucun livre à retourner.',
    'return.issue':      "Date d'emprunt",
    'return.due':        'Date limite',
    'return.submit':     'Retourner',
    'return.inProgress': 'En cours',

    // Reservations
    'reservations.title':    'Gestion des réservations',
    'reservations.subtitle': 'Créer, consulter et annuler les réservations de livres indisponibles.',
    'reservations.filter':   'Filtrer par statut',
    'reservations.loading':  'Chargement des réservations…',
    'reservations.empty':    'Aucune réservation',
    'reservations.book':     'Livre',
    'reservations.user':     'Adhérent',
    'reservations.status':   'Statut',
    'reservations.date':     'Réservation',
    'reservations.expiry':   'Expiration',
    'reservations.actions':  'Actions',
    'reservations.view':     'Voir',
    'reservations.cancel':   'Annuler',
    'reservations.delete':   'Supprimer',
    'reservations.create':   'Créer une réservation',
    'reservations.book.select': 'Sélectionner un livre',
    'reservations.user.select': 'Sélectionner un adhérent',
    'reservations.submit':   'Réserver',
    'reservations.detail.title': 'Détail de la réservation',
    'reservations.detail.close': 'Fermer',
    'reservations.cancel.title': 'Annuler la réservation',
    'reservations.cancel.confirm': "Confirmer l'annulation de la réservation du livre",
    'reservations.cancel.for': 'pour',
    'reservations.cancel.yes': 'Annuler la réservation',
    'reservations.cancel.keep': 'Garder',
    'reservations.delete.title': 'Supprimer la réservation',
    'reservations.delete.confirm': 'Supprimer définitivement la réservation du livre',
    'reservations.delete.yes': 'Supprimer',

    // Forbidden
    'forbidden.icon':  '🔒',
    'forbidden.title': 'Accès refusé',
    'forbidden.text':  "Vous n'avez pas les droits nécessaires pour accéder à cette page.",
    'forbidden.home':  "Retour à l'accueil",

    // Logout
    'logout.icon':  '👋',
    'logout.title': 'Déconnexion',
    'logout.text':  'Vous avez été déconnecté avec succès.',
    'logout.login': 'Se reconnecter',

    // Footer
    'footer.brand':     'KGT library',
    'footer.desc':      'Espace de savoir et de sérénité pour réviser, lire et travailler.',
    'footer.nav':       'Navigation',
    'footer.books':     'Catalogue',
    'footer.users':     'Adhérents',
    'footer.reservations': 'Réservations',
    'footer.legal':     'Légal',
    'footer.privacy':   'Confidentialité',
    'footer.terms':     "Conditions d'utilisation",
    'footer.rights':    'Tous droits réservés.',
    'footer.built':     'Conçu avec',

    // Theme
    'theme.dark':       'Mode sombre',
    'theme.light':      'Mode clair',

    // Common
    'loading':          'Chargement',
    'retry':            'Réessayer',

    // Backend
    'backend.offline':  'Le serveur est actuellement indisponible. Veuillez réessayer plus tard.',
  },

  en: {
    // Brand
    'brand.name':       'KGT library',
    'brand.sub':        'Library',

    // Nav
    'nav.books':        'Books',
    'nav.users':        'Members',
    'nav.reservations': 'Reservations',
    'nav.borrow':       'Borrow',
    'nav.return':       'Return',
    'nav.greeting':     'Hello,',
    'nav.login':        'Sign in',
    'nav.logout':       'Sign out',

    // Home
    'home.badge':       'Library-café · Book management',
    'home.title1':      'The quiet',
    'home.title2':      'place',
    'home.title3':      'you needed.',
    'home.subtitle':    'A space of knowledge and serenity to study, read and work in true silence.',
    'home.cta.login':   'Sign in',
    'home.cta.catalog': 'Browse catalog',
    'home.visual.label':'A space of knowledge and serenity',
    'home.stat1.value': '12+',
    'home.stat1.label': 'Books managed',
    'home.stat2.value': '24/7',
    'home.stat2.label': 'Online access',

    // Login
    'login.brand':      'KGT library',
    'login.title':      'Sign in',
    'login.subtitle':   'Access your library space',
    'login.username':   'Username',
    'login.username.ph':'Your username',
    'login.username.hint': 'Username provided by the administrator.',
    'login.password':   'Password',
    'login.password.ph':'Your password',
    'login.submit':     'Sign in',
    'login.error':     'Incorrect username or password.',

    // Books
    'books.title':      'Book catalog',
    'books.subtitle':   'Manage the library collection.',
    'books.add':        '+ Add a book',
    'books.loading':    'Loading books…',
    'books.retry':      'Retry',
    'books.empty':      'No books found in the catalog.',
    'books.id':         'ID',
    'books.name':       'Title',
    'books.author':     'Author',
    'books.genre':      'Genre',
    'books.copies':     'Copies',
    'books.actions':    'Actions',
    'books.view':       'View',
    'books.edit':       'Edit',
    'books.delete':     'Delete',

    // Create book
    'book.create.title':   'Add a book',
    'book.create.subtitle':'Enrich the library catalog.',
    'book.name':           'Book title',
    'book.name.ph':        'e.g. The Little Prince',
    'book.author':         'Author',
    'book.author.ph':      'e.g. Antoine de Saint-Exupéry',
    'book.genre':          'Genre',
    'book.genre.ph':       'e.g. Fiction, Novel, Sci-fi…',
    'book.copies':         'Number of copies',
    'book.copies.ph':      '0',
    'book.save':           'Save',
    'book.cancel':         'Cancel',

    // Update book
    'book.update.title':   'Edit book',
    'book.update.subtitle':'Update the book information.',

    // Book details
    'book.details.title':   'Borrow history',
    'book.details.book':    'Book',
    'book.details.loading': 'Loading details…',
    'book.details.userId':  'Member ID',
    'book.details.issue':   'Issue date',
    'book.details.return':  'Return date',
    'book.details.notReturned': 'Not returned',

    // Users
    'users.title':      'Member list',
    'users.subtitle':   'Manage library users.',
    'users.add':        '+ Add a member',
    'users.loading':    'Loading users…',
    'users.empty':      'No users found.',
    'users.id':         'ID',
    'users.name':       'Name',
    'users.username':   'Username',
    'users.role':       'Role',
    'users.history':    'History',
    'users.edit':       'Edit',

    // Registration
    'user.create.title':    'Add a member',
    'user.create.subtitle': 'Create a new user account.',
    'user.fullName':        'Full name',
    'user.fullName.ph':     'e.g. Marie Dupont',
    'user.username':        'Username',
    'user.username.ph':     'e.g. marie',
    'user.password':        'Password',
    'user.password.ph':     'Secure password',
    'user.role':            'Role',
    'user.role.user':       'User',
    'user.role.admin':      'Administrator',
    'user.create.submit':   'Create account',

    // Update user
    'user.update.title':    'Edit member',
    'user.update.subtitle': 'Update user information.',

    // User details
    'user.details.title':    'Borrow history',
    'user.details.user':     'Member',
    'user.details.bookId':   'Book ID',

    // Borrow
    'borrow.title':      'Borrow a book',
    'borrow.subtitle':   'Available books in the library.',
    'borrow.loading':    'Loading books…',
    'borrow.empty':      'No books available for borrowing.',
    'borrow.submit':     'Borrow',
    'borrow.success':    'Book borrowed successfully.',

    // Return
    'return.title':      'Return a book',
    'return.subtitle':   'Currently borrowed books.',
    'return.loading':    'Loading books…',
    'return.empty':      'No books to return.',
    'return.issue':      'Issue date',
    'return.due':        'Due date',
    'return.submit':     'Return',
    'return.inProgress': 'In progress',

    // Reservations
    'reservations.title':    'Reservation management',
    'reservations.subtitle': 'Create, view and cancel reservations for unavailable books.',
    'reservations.filter':   'Filter by status',
    'reservations.loading':  'Loading reservations…',
    'reservations.empty':    'No reservations',
    'reservations.book':     'Book',
    'reservations.user':     'Member',
    'reservations.status':   'Status',
    'reservations.date':     'Reserved',
    'reservations.expiry':   'Expiry',
    'reservations.actions':  'Actions',
    'reservations.view':     'View',
    'reservations.cancel':   'Cancel',
    'reservations.delete':   'Delete',
    'reservations.create':   'Create a reservation',
    'reservations.book.select': 'Select a book',
    'reservations.user.select': 'Select a member',
    'reservations.submit':   'Reserve',
    'reservations.detail.title': 'Reservation details',
    'reservations.detail.close': 'Close',
    'reservations.cancel.title': 'Cancel reservation',
    'reservations.cancel.confirm': 'Confirm cancellation of the reservation for',
    'reservations.cancel.for': 'for',
    'reservations.cancel.yes': 'Cancel reservation',
    'reservations.cancel.keep': 'Keep',
    'reservations.delete.title': 'Delete reservation',
    'reservations.delete.confirm': 'Permanently delete the reservation for',
    'reservations.delete.yes': 'Delete',

    // Forbidden
    'forbidden.icon':  '🔒',
    'forbidden.title': 'Access denied',
    'forbidden.text':  "You don't have the necessary permissions to access this page.",
    'forbidden.home':  'Back to home',

    // Logout
    'logout.icon':  '👋',
    'logout.title': 'Signed out',
    'logout.text':  'You have been signed out successfully.',
    'logout.login': 'Sign in again',

    // Footer
    'footer.brand':     'KGT library',
    'footer.desc':      'A space of knowledge and serenity to study, read and work.',
    'footer.nav':       'Navigation',
    'footer.books':     'Catalog',
    'footer.users':     'Members',
    'footer.reservations': 'Reservations',
    'footer.legal':     'Legal',
    'footer.privacy':   'Privacy',
    'footer.terms':     'Terms of service',
    'footer.rights':    'All rights reserved.',
    'footer.built':     'Designed with',

    // Theme
    'theme.dark':       'Dark mode',
    'theme.light':      'Light mode',

    // Common
    'loading':          'Loading',
    'retry':            'Retry',

    // Backend
    'backend.offline':  'The server is currently unavailable. Please try again later.',
  }
};

@Injectable({ providedIn: 'root' })
export class I18nService {

  private currentLang = new BehaviorSubject<Lang>(this.loadLang());
  lang$ = this.currentLang.asObservable();

  constructor() {}

  get lang(): Lang {
    return this.currentLang.value;
  }

  t(key: string): string {
    return TRANSLATIONS[this.currentLang.value]?.[key] ?? key;
  }

  setLang(lang: Lang): void {
    this.currentLang.next(lang);
    localStorage.setItem('kgt-lang', lang);
    document.documentElement.setAttribute('lang', lang);
  }

  toggleLang(): void {
    this.setLang(this.currentLang.value === 'fr' ? 'en' : 'fr');
  }

  private loadLang(): Lang {
    const saved = localStorage.getItem('kgt-lang') as Lang;
    if (saved === 'fr' || saved === 'en') {
      document.documentElement.setAttribute('lang', saved);
      return saved;
    }
    const browserLang = navigator.language.startsWith('fr') ? 'fr' : 'en';
    document.documentElement.setAttribute('lang', browserLang);
    return browserLang;
  }
}
