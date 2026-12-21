/**
 * Legal texts, copied verbatim from the web frontend (gobus_front/src/legal/legal-data.ts).
 * Keep both files in sync when the texts change.
 */
const TERMS_DATE = '2026-11-19';
const PARTNER_DATE = '2026-11-19';

export type LegalKey =
  | 'mentions-legales' | 'conditions' | 'confidentialite'
  | 'annulation-remboursement' | 'conditions-partenaires';

export interface LegalSection { heading: string; body: string[] }

export interface LegalDoc {
    key: LegalKey;
    label: string;     // pied de page
    title: string;
    summary: string;
    updatedAt: string; // date de la version
    sections: LegalSection[];
    }
export const LEGAL_DOCS: LegalDoc[] = [
  {
    key: 'mentions-legales',
    label: 'Mentions légales',
    title: 'Mentions légales',
    summary: 'Éditeur du site, contact et hébergeur.',
    updatedAt: '2026-10-12',
    sections: [
      { heading: 'Éditeur', body: [
        'La plateforme GOBUS (site web et applications) est éditée par Gobus Sarl  au capital de 1.500.000 FCFA, immatriculée au Registre du Commerce et du Crédit Mobilier (RCCM) sous le numéro CI-ABJ-03-2026-B12-00178.',
        'Numéro de compte contribuable : 2601200L. Siège social : Lot 471 Ilôt 44 Abidjan Koumassi Soweto derrière l\'hôpital, Côte d’Ivoire.',
      ] },
      { heading: 'Contact', body: [
        'Email : info@gobus.voyage, contact@gobus.voyage. Téléphone : +225 07 06 18 96 60.',
        'Pour toute question sur une réservation, indiquez la référence de celle-ci dans votre message.',
      ] },
      { heading: 'Direction de la publication', body: [
        'Le directeur de la publication est Assofi Ehouman Dominique CTO de GOBUS.',
      ] },
      { heading: 'Hébergement', body: [
        'La plateforme est hébergée par cloudFlare et Render.',
      ] },
      { heading: 'Propriété intellectuelle', body: [
        'Le nom GoBus, le logo, les textes, les graphismes et les logiciels de la plateforme sont la propriété de GoBus ou de ses concédants et sont protégés par la loi. Toute reproduction ou réutilisation sans autorisation écrite préalable est interdite.',
      ] },
      { heading: 'Données personnelles', body: [
        'Le traitement des données personnelles est décrit dans la politique de confidentialité.',
      ] },
    ],
  },
  {
    key: 'conditions',
    label: 'Conditions d’utilisation et de vente',
    title: 'Conditions d’utilisation et de vente',
    summary: 'Règles d’utilisation de GoBus, réservation, paiement et billets.',
    updatedAt: TERMS_DATE,
    sections: [
      { heading: 'Objet et définitions', body: [
        'Les présentes conditions régissent l’utilisation de la plateforme GoBus et la réservation de billets de transport auprès de compagnies partenaires. En créant un compte ou en réservant, vous les acceptez.',
        'Dans ce texte : « GoBus » désigne l’éditeur de la plateforme ; « Voyageur » toute personne qui réserve un billet ; « Compagnie » le transporteur qui assure le voyage ; « Billet » le titre de transport nominatif, matérialisé par un QR code, émis pour un passager et un voyage.',
      ] },
      { heading: 'Le rôle de GoBus', body: [
        'GoBus est une plateforme d’intermédiation : elle permet de consulter les voyages, de réserver, de payer en ligne et de recevoir ses billets. Elle n’exploite pas les véhicules et n’assure pas elle-même le transport.',
        'Le contrat de transport est conclu entre le Voyageur et la Compagnie lorsque la réservation est confirmée. La Compagnie est responsable de l’exécution du voyage.',
      ] },
      { heading: 'Compte voyageur', body: [
        'Un compte est nécessaire pour réserver. Vous fournissez des informations exactes (nom, adresse email, numéro de téléphone) et les tenez à jour. Vous devez être majeur, ou agir avec l’accord de votre représentant légal.',
        'Vous êtes responsable de la confidentialité de votre mot de passe et de l’activité menée depuis votre compte. Signalez sans délai toute utilisation que vous n’avez pas autorisée.',
      ] },
      { heading: 'Réservation', body: [
        'Vous choisissez un voyage, le nombre de passagers et, pour chacun, son nom et son âge. Le nom saisi doit correspondre à celui de la pièce d’identité du passager.',
        'Les places sont retenues pendant le délai indiqué lors de la réservation (30 minutes par défaut). Sans paiement dans ce délai, la réservation est annulée automatiquement et les places sont remises en vente.',
        'La réservation n’est confirmée qu’après réception du paiement. Vous recevez alors vos billets.',
      ] },
      { heading: 'Prix et paiement', body: [
        'Les prix sont exprimés en francs CFA (FCFA), toutes taxes comprises lorsque celles-ci s’appliquent. Le prix total, frais de service éventuels inclus, est affiché avant la validation du paiement.',
        'Le paiement s’effectue par Mobile Money, par l’intermédiaire du prestataire FeexPay. GoBus transmet votre numéro Mobile Money à FeexPay pour initier le paiement, mais ne reçoit ni ne conserve votre code secret.',
      ] },
      { heading: 'Billets et QR code', body: [
        'Un billet est émis pour chaque passager. Il est envoyé par email, par WhatsApp ou par les deux, selon le choix fait lors de la réservation. Si vous ne le recevez pas, vérifiez vos courriers indésirables puis contactez le service client : nous pouvons le renvoyer.',
        'Le QR code est personnel et ne peut être utilisé qu’une seule fois. Il devient invalide après le départ du voyage, ou dès l’annulation de la réservation.',
        'Ne partagez pas votre QR code, y compris en capture d’écran : la première personne qui le présente le valide, et le passager peut alors se voir refuser l’embarquement. Les billets sont nominatifs et leur revente est interdite.',
        'Enregistrez vos billets sur votre téléphone avant le voyage, afin de pouvoir les présenter sans connexion.',
      ] },
      { heading: 'Embarquement', body: [
        'Présentez-vous avant l’heure de départ avec votre QR code (sur téléphone ou imprimé) et une pièce d’identité. La Compagnie scanne chaque billet avec l’application GoBus et peut vérifier que le nom correspond à votre pièce d’identité.',
        'Un billet invalide, expiré, déjà utilisé ou établi pour un autre voyage est refusé. Si votre QR code est illisible, la Compagnie peut valider votre billet manuellement après vérification de votre identité.',
      ] },
      { heading: 'Annulation, modification et remboursement', body: [
        'L’annulation et le remboursement sont régis par la politique d’annulation et de remboursement, qui fait partie des présentes conditions. Le voyage étant réservé pour une date et un horaire précis, ces règles sont les seules possibilités d’annulation offertes au Voyageur.',
      ] },
      { heading: 'Obligations du Voyageur', body: [
        'Vous utilisez GoBus de bonne foi : informations exactes, aucun usage frauduleux, aucune tentative d’accès à un compte ou à des données qui ne sont pas les vôtres, aucune revente de billets. Vous respectez les règles de la Compagnie (bagages, comportement, consignes de sécurité).',
        'En cas de manquement grave, GoBus peut suspendre ou fermer votre compte et annuler les billets concernés.',
      ] },
      { heading: 'Responsabilité', body: [
        'La Compagnie est responsable de l’exécution du transport : horaires, sécurité, bagages, retards et incidents pendant le voyage. GoBus est responsable du fonctionnement de la plateforme, de l’enregistrement de vos réservations et de l’envoi de vos billets.',
        'GoBus ne peut être tenue responsable des interruptions dues à un cas de force majeure, aux opérateurs de télécommunication ou de paiement, ni des informations inexactes fournies par le Voyageur. Aucune clause du présent texte n’exclut la responsabilité de GoBus ou de la Compagnie en cas de faute lourde, de dol, ou lorsque la loi l’interdit.',
      ] },
      { heading: 'Disponibilité de la plateforme', body: [
        'GoBus s’efforce d’assurer un accès continu, mais peut suspendre le service pour maintenance ou pour une raison technique.',
      ] },
      { heading: 'Service client et réclamations', body: [
        'Pour toute question ou réclamation : contact@gobus.voyage ou +225 07 06 18 96 60. Nous répondons sous 24 heures.',
        'Indiquez la référence de votre réservation. À défaut de solution amiable, vous pouvez saisir la juridiction compétente.',
      ] },
      { heading: 'Données personnelles', body: [
        'Vos données sont traitées conformément à la politique de confidentialité et à la loi ivoirienne sur la protection des données à caractère personnel.',
      ] },
      { heading: 'Modification des conditions', body: [
        'GoBus peut modifier ces conditions. La version applicable à une réservation est celle en vigueur à la date de cette réservation. La date de la version figure en haut de cette page.',
      ] },
      { heading: 'Droit applicable et litiges', body: [
        'Les présentes conditions sont soumises au droit ivoirien. Les parties recherchent d’abord une solution amiable. À défaut, le litige relève du Tribunal de commerce d’Abidjan.',
      ] },
    ],
  },
  {
    key: 'confidentialite',
    label: 'Confidentialité',
    title: 'Politique de confidentialité',
    summary: 'Données collectées, finalités, conservation et vos droits.',
    updatedAt: '2026-11-19',
    sections: [
      { heading: 'Qui est responsable de vos données', body: [
        'Le responsable du traitement est GoBus, dont l’identité figure dans les mentions légales. Contact pour vos données : contact@gobus.voyage.',
        'Nos traitements font l’objet de la déclaration prévue par la loi ivoirienne auprès de l’ARTCI : [À COMPLÉTER : référence du récépissé ou de l’autorisation].',
      ] },
      { heading: 'Les données que nous collectons', body: [
        'Compte : nom, adresse email, numéro de téléphone, mot de passe (conservé de façon sécurisée).',
        'Réservation : voyage, nom et âge de chaque passager, place, mode d’envoi des billets choisi (email, WhatsApp ou les deux), statut de la réservation.',
        'Paiement : montant, moyen de paiement et référence de transaction. Nous ne conservons pas vos numéros de carte ni vos identifiants de paiement.',
        'Billets : QR code de chaque passager et historique de validation (date du scan, compagnie qui a validé).',
        'Échanges avec le service client, et données techniques de connexion nécessaires à la sécurité du service.',
        'Compagnies partenaires : nom, coordonnées, adresse, logo et documents justificatifs de leur activité de transport.',
      ] },
      { heading: 'Pourquoi nous les utilisons', body: [
        'Gérer votre compte et vos réservations, traiter les paiements et les remboursements, émettre et envoyer vos billets, permettre le contrôle à l’embarquement, répondre à vos demandes, assurer la sécurité de la plateforme et prévenir la fraude, et respecter nos obligations légales et comptables.',
        'Vos données ne sont ni vendues ni louées. Les messages promotionnels ne sont envoyés qu’avec votre accord, que vous pouvez retirer à tout moment.',
      ] },
      { heading: 'Qui reçoit vos données', body: [
        'La Compagnie qui assure votre voyage reçoit le nom, l’âge et la place des passagers, et votre contact si nécessaire à l’exécution du voyage. FeexPay reçoit les informations nécessaires au paiement et au remboursement, dont votre numéro Mobile Money.',
        'Votre numéro de téléphone est transmis à Meta (WhatsApp) uniquement si vous choisissez WhatsApp pour recevoir vos billets. Vos emails sont envoyés par Brevo. Notre hébergeur stocke les données.',
        'Le personnel habilité de GoBus (support, administration) y accède selon ses fonctions, et ses actions sensibles sont journalisées. Les autorités peuvent obtenir des données sur demande légale.',
      ] },
      { 
        heading: 'Transferts hors de Côte d’Ivoire', 
        body: [
          'Certains prestataires techniques peuvent traiter des données hors de Côte d’Ivoire : Supabase (base de données), Render (hébergement backend), Cloudflare (diffusion et sécurité de l’interface web), Brevo (envoi des emails), Google (polices de caractères Google Fonts, qui reçoit l’adresse IP de votre appareil à l’affichage des pages) ainsi que Meta pour les notifications via WhatsApp.',
          'Selon la configuration de nos serveurs, ces données sont hébergées ou transitent principalement vers l’Union européenne et les États-Unis. Chaque prestataire applique des garanties contractuelles strictes (clauses contractuelles types et accords de traitement des données conformes aux standards internationaux) ainsi que des mesures de chiffrement assurant un niveau de protection conforme aux exigences de la réglementation ivoirienne.'
        ] 
      },
      { 
        heading: 'Combien de temps nous les conservons', 
        body: [
          'Compte et données de réservation : 3 ans à compter de votre dernière activité ou réservation. Données de paiement et pièces comptables : 10 ans, conformément aux obligations légales et comptables en vigueur (droit OHADA).',
          'Historique de validation des billets : 1 an après la date du voyage. Échanges avec le service client : 1 an après la clôture de votre demande. À l’issue de ces durées, les données sont supprimées ou anonymisées.'
        ] 
      },
      { heading: 'Sécurité', body: [
        'Les échanges sont chiffrés, les accès sont limités selon les rôles, les mots de passe sont protégés et chaque QR code est signé de façon à ne pas pouvoir être fabriqué. Aucune mesure n’est infaillible : en cas d’incident touchant vos données, nous vous informons et informons l’autorité compétente lorsque la loi l’exige.',
      ] },
      { heading: 'Vos droits', body: [
        'Vous pouvez demander l’accès à vos données, leur rectification, leur suppression, vous opposer à certains traitements et retirer votre consentement, notamment pour les messages promotionnels. Écrivez à contact@gobus.voyage en précisant votre demande. Nous répondons sous 15 jours.',
        'Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir l’Autorité de Régulation des Télécommunications/TIC de Côte d’Ivoire (ARTCI).',
      ] },
      { heading: 'Cookies et stockage local', body: [
        'GoBus utilise uniquement le stockage technique nécessaire au fonctionnement du service, par exemple pour maintenir votre session. Nous n’utilisons pas de cookies publicitaires. Si nous ajoutons un outil de mesure d’audience, nous demanderons votre accord avant son activation.',
      ] },
      { heading: 'Mineurs', body: [
        'Le service s’adresse aux personnes majeures. Les données d’un passager mineur sont saisies par l’adulte qui réserve, sous sa responsabilité.',
      ] },
      { heading: 'Modification de cette politique', body: [
        'Nous pouvons mettre à jour cette politique. La date de la version figure en haut de cette page, et nous vous informons en cas de changement important.',
      ] },
    ],
  },
  {
    key: 'annulation-remboursement',
    label: 'Annulation et remboursement',
    title: 'Politique d’annulation et de remboursement',
    summary: 'Annulation, retard et remboursement des billets.',
    updatedAt: TERMS_DATE,
    sections: [
      { heading: 'Principe', body: [
        'Ces règles s’appliquent à toutes les réservations faites sur GoBus, sauf mention contraire affichée pour un voyage avant le paiement. Elles font partie des conditions d’utilisation et de vente.',
      ] },
      { heading: 'Réservation non payée', body: [
        'Une réservation non payée dans le délai indiqué lors de la réservation est annulée automatiquement. Aucun montant n’est débité et les places sont remises en vente.',
      ] },
      {
        heading: 'Annulation par le voyageur',
        body: [
          'Plus de 48 heures avant le départ : remboursement de 50 % du prix du billet.',
          'Entre 48 heures et 24 heures avant le départ : remboursement de 25 % du prix du billet.',
          'Moins de 24 heures avant le départ : 0 % du prix du billet est remboursé (aucun remboursement).',
          'Les frais de service éventuels ne sont pas remboursés.',
          'Le délai est calculé à partir de la réception de votre demande par GoBus. Dès l’annulation, la réservation passe au statut annulé, les QR codes deviennent invalides et les places sont remises en vente.'
        ]
      },
      { heading: 'Annulation ou modification par la compagnie', body: [
        'Si la Compagnie annule le voyage, ou le modifie de façon importante (date, horaire, trajet), vous pouvez obtenir le remboursement intégral du billet, ou un report sur un autre voyage lorsqu’il est disponible.',
        'GoBus vous informe par email ou par WhatsApp dès qu’elle en a connaissance.',
      ] },
      { 
        heading: 'Retard ou voyage non effectué', 
        body: [
          'Si le voyage n’est pas effectué, vous êtes remboursé intégralement. En cas de retard, la Compagnie vous informe. Au-delà de 2 heures de retard par rapport à l’heure de départ prévue, vous pouvez demander l’annulation de votre billet avec remboursement ou un report sans frais.'
        ]
      },
      { heading: 'Billet non utilisé', body: [
        'Le QR code expire au départ du voyage. Un billet non utilisé du fait de l’absence du voyageur n’est pas remboursé.',
      ] },
      { heading: 'Comment le remboursement est effectué', body: [
        'Le remboursement est déclenché par GoBus après l’annulation de la réservation et versé via FeexPay sur le moyen de paiement utilisé lors de la réservation, dans un délai de 7 jours ouvrés. Les frais éventuels de l’opérateur de paiement sont à la charge de GoBus.',
        'Vous recevez une confirmation par email. Le délai de réception sur votre compte dépend de votre opérateur de paiement.',
      ] },
      { heading: 'Faire une demande', body: [
        'Écrivez à contact@gobus.voyage ou appelez le +225 07 06 18 96 60 en indiquant la référence de la réservation, le nom du passager et le motif de la demande.',
      ] },
    ],
  },
  {
    key: 'conditions-partenaires',
    label: 'Conditions partenaires',
    title: 'Conditions partenaires transporteurs',
    summary: 'Obligations des compagnies, validation des billets et commissions.',
    updatedAt: PARTNER_DATE,
    sections: [
      { heading: 'Objet et acceptation', body: [
        'Ces conditions régissent l’accès des compagnies de transport à GoBus pour publier leurs voyages, recevoir des réservations et valider les billets. Elles sont acceptées lors de l’inscription de la compagnie.',
      ] },
      { heading: 'Admission', body: [
        'La Compagnie fournit son identité (dénomination, numéro RCCM, adresse, contact, logo) et ses justificatifs : agrément de transport, carte(s) de transport et assurance en cours de validité. GoBus examine le dossier et peut l’accepter, demander des éléments complémentaires ou le refuser. En cas de refus, le motif est communiqué par email.',
        'Le compte est activé après validation. La Compagnie garantit l’exactitude de ses informations et informe GoBus sans délai de toute modification, en particulier de la perte, du retrait ou de l’expiration d’un agrément ou d’une assurance.',
      ] },
      { heading: 'Obligations de la Compagnie', body: [
        'La Compagnie exerce son activité dans le respect de la réglementation applicable au transport de personnes. Ses véhicules, ses conducteurs et ses assurances sont conformes et en cours de validité.',
        'Elle exécute les voyages vendus aux horaires et aux conditions publiés, traite les voyageurs avec respect et répond aux réclamations qui la concernent.',
      ] },
      { heading: 'Publication des voyages', body: [
        'La Compagnie publie des voyages exacts : trajet, date, horaires, prix, nombre de places réellement disponibles et points d’embarquement. Elle met à jour sans délai tout changement.',
        'Si elle doit annuler un voyage, elle le fait dans GoBus le plus tôt possible. Les voyageurs concernés sont alors remboursés ou reportés selon la politique d’annulation et de remboursement.',
      ] },
      { heading: 'Validation des billets', body: [
        'La Compagnie valide chaque billet à l’embarquement avec l’application GoBus. Un QR code ne peut être utilisé qu’une seule fois et expire au départ du voyage. Le nom du passager s’affiche pour permettre le contrôle d’identité.',
        'Une validation manuelle n’est faite qu’après vérification de la pièce d’identité du passager. Un billet refusé par l’application ne doit pas être accepté.',
        'La Compagnie protège ses identifiants et ses appareils. L’historique des validations est conservé et peut être utilisé pour traiter les réclamations.',
      ] },
      { heading: 'Prix, commission et reversements', body: [
        'GoBus encaisse le prix des billets pour le compte de la Compagnie. GoBus ne prélève aucune commission sur ce prix : sa rémunération provient de frais de service par réservation, payés par le voyageur en plus du prix des billets : une commission de 200 FCFA, plus 1,8 % du montant formé par le prix des billets et cette commission.',
        'Les sommes dues à la Compagnie lui sont reversées chaque semaine, par Mobile Money sur le compte indiqué par la Compagnie, déduction faite des remboursements accordés aux voyageurs.',
      ] },
      { heading: 'Annulations et remboursements', body: [
        'Les remboursements dus à un voyageur du fait de la Compagnie (annulation, voyage non effectué) sont à la charge de la Compagnie et peuvent être déduits des sommes à lui reverser.',
      ] },
      { heading: 'Données des passagers', body: [
        'La Compagnie reçoit le nom, l’âge et la place des passagers de ses voyages. Elle les utilise uniquement pour exécuter le voyage et contrôler l’embarquement. Elle ne les cède pas, ne les utilise pas à des fins commerciales et les protège.',
        'Elle respecte la loi ivoirienne sur la protection des données personnelles pour ses propres traitements, et informe GoBus sans délai de toute violation de données. Elle supprime ces données au-delà de 30 jours.',
      ] },
      { heading: 'Suspension et résiliation', body: [
        'GoBus peut suspendre ou fermer le compte d’une Compagnie en cas de non-respect de ces conditions, de perte d’agrément ou d’assurance, de fraude ou de réclamations répétées et fondées. La Compagnie peut quitter la plateforme avec un préavis de 30 jours',
        'Dans tous les cas, la Compagnie reste tenue d’honorer les voyages déjà vendus, ou de rembourser les voyageurs si elle ne le peut pas.',
      ] },
      { heading: 'Responsabilité', body: [
        'La Compagnie est seule responsable de l’exécution du transport et garantit GoBus contre les réclamations qui en découlent. GoBus est responsable du fonctionnement de la plateforme et de l’encaissement des paiements.',
      ] },
      { heading: 'Image et propriété intellectuelle', body: [
        'La Compagnie autorise GoBus à afficher son nom et son logo pour présenter ses voyages. L’application et la plateforme restent la propriété de GoBus ; la Compagnie dispose d’un droit d’usage limité, non transférable, pendant la durée de son admission.',
      ] },
     { 
        heading: 'Droit applicable et litiges', 
        body: [
          'Ces conditions sont soumises au droit ivoirien. Les parties recherchent d’abord une solution amiable. À défaut, le litige relève de la compétence exclusive du Tribunal de Commerce d’Abidjan.'
        ]
      },
    ],
  },
];
/** Documents shown in the passenger app (the partner terms are for transport companies). */

export const CLIENT_LEGAL_DOCS = LEGAL_DOCS.filter((d) => d.key !== 'conditions-partenaires');



export const legalDoc = (key: string | undefined) => LEGAL_DOCS.find((d) => d.key === key);
