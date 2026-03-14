//------------------------------------------------------------------
//                         PARTIE 1
//-----------------------------------------------------------------

// 1.1.1 Créer une base de données MongoDB
use fraudshield_banking

//1.1.2 Importer le fichier csv
mongoimport --db=fraudshield_banking --collection=transactions --type csv --headerline --file=/home/antho/Documents/FraudShield_Banking_Data.csv
/* Les champs essentiels à utiliser sont le type du fichier, la ligne d'entete, la collection, la bdd, et pour finir le fichier*/

//1.1.3Importez le dataset FraudShield_Banking_Data.csv dans une collection nommée transactions.
mongoimport --db=fraudshield_banking --collection=transactions --type csv --headerline --file=/home/antho/Documents/FraudShield_Banking_Data.csv
    //Combien de documents ont été importés ?
    // 50000 documents ont été insérés dans la collection transactions.

    //Quel est le type de données de chaque champ après l'import ?
    _id: objectId
    Transaction_ID: double
    Customer_ID: double
    Transaction_Amount (in Million): double
    Transaction_Time: string
    Transaction_Date: date
    Transaction_Type: string
    Merchant_ID: double
    Merchant_Category: string
    Transaction_Location: string
    Customer_Home_Location: string
    Distance_From_Home: double
    Device_ID: double
    IP_Address: string
    Card_Type: string
    Account_Balance (in Million): double
    Daily_Transaction_Count: double
    Weekly_Transaction_Count: double
    Avg_Transaction_Amount (in Million): double
    Max_Transaction_Last_24h (in Million): double
    Is_International_Transaction: string
    Is_New_Merchant: string
    Failed_Transaction_Count: double
    Unusual_Time_Transaction: string
    Previous_Fraud_Count: double
    Fraud_Label: string

    // Pourquoi certains champs numériques pourraient-ils être importés comme des strings ? Comment corriger cela ?
    Certains des champs numériques sont utilisé pour parler de l'heure de transactions (00h00), d'adresses IP (255.255.255.255), et des champs soit Yes soit No.
    Les string pour parler de l'heure de transactions pourrai devenir des Time adapté heure minutes, et les Yes ou No des booléan true ou false

// 1.2.1 Affichez les 5 premiers documents de la collection transactions.
db.transactions.find().limit(5)

// 1.2.2 Certains champs contiennent des valeurs "Yes"/"No". 
// Proposez une stratégie pour convertir ces champs en booléens. Implémentez cette conversion pour au moins 3 champs pertinents
db.transactions.updateMany({},[{$set: { Is_International_Transaction: {$cond: { if: { $eq: ["$Is_International_Transaction", "Yes"]}, then:true, else:false}}}},
                              {$set: { Unusual_Time_Transaction: {$cond: { if: { $eq: ["$Unusual_Time_Transaction", "Yes"]}, then:true, else:false}}}}
                              {$set: { Is_New_Merchant: {$cond: { if: { $eq: ["$Is_New_Merchant", "Yes"]}, then:true, else:false}}}}])


//------------------------------------------------------------------
//                         PARTIE 2 
//-----------------------------------------------------------------

// 2.1.1 Trouvez le nombre total de transactions frauduleuses dans le dataset.
db.transactions.countDocuments({Fraud_Label:{$eq:'Fraud'}}) // 2423
    // Comparez-le au nombre total de transactions
    db.transactions.countDocuments() // 50000 => Un peu plus de la moité des transaction ont été frauduleuses
    // Calculez le taux de fraude en pourcentage
    2423 / 50000 * 100 // 4.85% de transactions frauduleuses

// 2.1.2 Identifiez la transaction avec le montant le plus élevé.
    // Est-elle frauduleuse ? Affichez tous ses détails
    db.transactions.find().sort({ 'Transaction_Amount (in Million)': -1 }).limit(1)

    {
    _id: ObjectId('69aeea5cd2c058f2919223b3'),
    Transaction_ID: 902451,
    Customer_ID: 77250,
    'Transaction_Amount (in Million)': 9,  // Transaction de 9 millions
    Transaction_Time: '19:23',
    Transaction_Date: 2025-01-17T00:00:00.000Z,
    Transaction_Type: 'ATM',
    Merchant_ID: 27515,
    Merchant_Category: 'ATM',
    Transaction_Location: 'Singapore',
    Customer_Home_Location: 'Lahore',
    Distance_From_Home: 215,
    Device_ID: 480487,
    IP_Address: '140.98.205.212',
    Card_Type: 'Credit',
    'Account_Balance (in Million)': 4,
    Daily_Transaction_Count: 4,
    Weekly_Transaction_Count: 9,
    'Avg_Transaction_Amount (in Million)': 5,
    'Max_Transaction_Last_24h (in Million)': 8,
    Is_International_Transaction: true,
    Is_New_Merchant: true,
    Failed_Transaction_Count: 1,
    Unusual_Time_Transaction: false,
    Previous_Fraud_Count: 1,
    Fraud_Label: 'Normal'           // Non frauduleuse
    }

// 2.1.3 Listez les 10 clients (Customer_ID) ayant effectué le plus grand nombre de transactions.
    // Affichez uniquement leur ID et le nombre de leurs transactions.
    db.transactions.aggregate({
        $group: {
            _id:"$Customer_ID",
            nb_transac: {$sum : 1}
        }},
        {$sort:{nb_transac:-1}},
        {$limit:10}
    )
    // On groupe par id client puis et on compte le nombre de leur transaction 

    Résulatat : 
    {
    _id: null,
    nb_transac: 10
    }
    {
    _id: 15303,
    nb_transac: 6
    }
    {
    _id: 10985,
    nb_transac: 6
    }
    {
    _id: 88220,
    nb_transac: 6
    }
    {
    _id: 43223,
    nb_transac: 6
    }
    {
    _id: 73892,
    nb_transac: 5
    }
    {
    _id: 23615,
    nb_transac: 5
    }
    {
    _id: 61179,
    nb_transac: 5
    }
    {
    _id: 92323,
    nb_transac: 5
    }
    {
    _id: 75129,
    nb_transac: 5
    }

// 2.2.1 Trouvez toutes les transactions qui remplissent SIMULTANÉMENT ces critères :
    // Montant supérieur à 5 millions
    // Transaction internationale
    // Effectuée avec une carte de crédit
    // Compte ayant un historique de fraude (Previous_Fraud_Count > 0)
    db.transactions.find({
        'Transaction_Amount (in Million)': {$gt: 5},
        Card_Type: {$eq:'Credit'},
        Previous_Fraud_Count: {$gt:0},
        Is_International_Transaction: true
    })

    // Combien de transactions correspondent ? 
    db.transactions.countDocuments({
        'Transaction_Amount (in Million)': {$gt: 5},
        Card_Type: {$eq:'Credit'},
        Previous_Fraud_Count: {$gt:0},
        Is_International_Transaction: true
    })
    // 2667 transactions correspondent.

    // Quel est le taux de fraude parmi celles-ci ?
    db.transactions.countDocuments({
        'Transaction_Amount (in Million)': {$gt: 5},
        Card_Type: {$eq:'Credit'},
        Previous_Fraud_Count: {$gt:0},
        Is_International_Transaction: true,
  			Fraud_Label: 'Fraud'
    })
    // 173 transactions sont frauduleuses parmi les 2667, donc on za un taux de fraude d'environ 6.48% (173/2667*100).

// 2.2.2 Identifiez les transactions effectuées à une heure inhabituelle (Unusual_Time_Transaction)
// ET à plus de 100 km du domicile du client (Distance_From_Home).
    db.transactions.find({
        Unusual_Time_Transaction: true,
        Distance_From_Home: {$gt: 100}
    })
    // Parmi ces transactions, combien sont frauduleuses ?
    db.transactions.countDocuments({
        Unusual_Time_Transaction: true,
        Distance_From_Home: {$gt: 100},
  		Fraud_Label: 'Fraud'
    })
    // => 1231 transactions sont à une heure inhabituelle, à plus de 100 km du domicile du client, et sont frauduleuses.

// 2.2.3 Recherchez les transactions effectuées dans les catégories de marchands suivantes : "Electronics", "Jewelry", "Luxury Goods". 
    // Affichez uniquement le Transaction_ID, le montant, la catégorie et le statut de fraude.
    db.transactions.find({
        Merchant_Category: {$in:['Electronics', 'Clothing', 'Restaurant']}
    },{
  		Transaction_ID:1,
  		'Transaction_Amount (in Million)':1,
  		Merchant_Category:1,
  		Fraud_Label:1
    })

// 2.3.1 Le système a détecté une erreur : toutes les transactions du client "CUST0012345" datant du 15/01/2024 ont été incorrectement marquées comme frauduleuses.
    // Corrigez cette erreur en les marquant comme légitimes.
    db.transactions.updateMany({
        Customer_ID: 24239,
        Transaction_Date: new Date("2024-01-15")
    },{
        $set:{
            Fraud_Label: 'Normal'
        }
    })
    // Cependant aucun client n'a été trouvé.
    
//  2.3.2 Ajoutez un nouveau champ risk_level à toutes les transactions. Ce champ doit être calculé selon ces règles :
    /*"HIGH" si : (montant > 10 millions) OU (Previous_Fraud_Count > 2) OU (Distance_From_Home >500)
    "MEDIUM" si : (montant > 5 millions) OU (Transaction internationale) OU (Failed_Transaction_Count> 3)
    "LOW" pour tous les autres cas*/
    
    //Implémentez cette logique en plusieurs étapes de mise à jour.
    // On commence à mettre à jour tout les cas à 'LOW' : 
    db.transactions.updateMany({},{
        $set:{
        risk_level: 'LOW'
    }})
    // Puis on met à jour les cas 'MEDIUM' :
    db.transactions.updateMany({
        $or:[
  	        {'Transaction_Amount (in Million)': {$gt:5}},
  	        {Is_International_Transaction: true},
  	        {Failed_Transaction_Count: {$gt:3}}
        ]
    },{
        $set:{
            risk_level: 'MEDIUM'
        }
    })
    // Puis on met à jour les cas 'HIGH' :
    db.transactions.updateMany({
        $or:[
  	        {'Transaction_Amount (in Million)': {$gt:10}},
  	        {Previous_Fraud_Count: {$gt:2}},
  	        {Distance_From_Home: {$gt:500}}
        ]
    },{
        $set:{
            risk_level: 'HIGH'
        }
    })

// 2.3.3 Pour des raisons de conformité RGPD, vous devez anonymiser les IP_Address de toutes les transactions de plus de 2 ans. 
    // Remplacez-les par "ANONYMIZED"
    db.transactions.updateMany({
        Transaction_Date: {$lte: new Date('2026-01-01')}
        },{
        $set:{
            IP_Address:"ANONYMIZED"
        }
    })

// 2.4.1 Créez une collection archive_transactions et déplacez-y toutes les transactions frauduleuses ayant plus de 3 tentatives échouées (Failed_Transaction_Count >= 3). 
    // Après vérification, supprimez-les de la collection principale.
    db.createCollection('archive_transactions') // on creeer la collection
    db.transactions.aggregate([                     // aucune Failed_Transaction_Count superieur à 3 dans le fichier
    {
        $match : {
            Failed_Transaction_Count: {$gte:2},
            Fraud_Label: 'Fraud'
    }},{
        $out : "archive_transactions"
    }])
    db.transactions.deleteMany({
        Failed_Transaction_Count: {$gt:3},
        Fraud_Label: 'Fraud'
    })

//------------------------------------------------------------------
//                         PARTIE 3
//-----------------------------------------------------------------
// 3.1.1 Identifiez les heures de la journée (0-23h) où le nombre de fraudes est le plus élevé.
    // Présentez les résultats triés par nombre de fraudes décroissant.
    db.transactions.aggregate([
    {
        $match: {
        Fraud_Label: 'Fraud'
  	    }
    },{
        $group: {
        _id: {$substr : ["$Transaction_Time",0,2]},     // On prend uniquement les heures
    	fraude: {$sum:1}
        }
    },
    {
        $sort:{fraude:-1}
    }])
    // Premier resuultat : 
    {
        _id: '21',
        fraude: 118
    }

// 3.1.2 Trouvez les clients qui ont effectué plus de 10 transactions en une seule journée ET dont au moins une transaction a été frauduleuse.
    // Affichez leur Customer_ID et le nombre total de transactions.
    db.transactions.aggregate([{
        $match:{
            Daily_Transaction_Count:{$gt:10},
            Previous_Fraud_Count:{$gte:1}
        }
    },{
        $sort:{
            Daily_Transaction_Count:-1
        }
    }])
    // 0 Resultats obtenu (personne n'a plus de 10 transactions en 1 seule journée) 

// 3.2.1 Identifiez les 5 localisations de transactions (Transaction_Location) avec le taux de fraude le plus élevé. 
    // Pour chaque localisation, affichez :
        // Le nom de la localisation
        // Le nombre total de transactions
        // Le nombre de fraudes 
        // Le taux de fraude en pourcentage
        db.transactions.aggregate([{
        $group:{
            _id : "$Transaction_Location",      // On groupe par localisation
            nb_transac : {$sum:1},              // On compte le nbre de transaction fait à cette endroit
            nb_fraudes: {$sum:{$cond:{if: {$eq: ["$Fraud_Label","Fraud"]},then:1,else:0}}}  // le nombre de fraudes
            }
        },
        {
        $project:{
            _id:0,
            Transaction_Location:"$_id",
            nb_transac:1,
            nb_fraudes:1,
            taux_fraude: { $multiply : [{                       // le taux est calcule en fonction de du nbre de fraude par rapport aux nombre de transactions
                $divide: ["$nb_fraudes","$nb_transac"]},
                100] 
            }
	    }
        },{
            $limit:5
        },{
        $sort:{
            taux_fraude:-1
        }
        }])

//  3.2.2 Trouvez toutes les transactions où la localisation de transaction est différente de la localisation du domicile du client (Customer_Home_Location), avec une distance supérieure à 200 km.
    db.transactions.aggregate([
    {
        $match:{
            Transaction_Location:{$ne: "$Customer_Home_Location"},
            Distance_From_Home: {$gt:200}
        }
    }])
    // Calculez le taux de fraude pour ces transactions "à distance"
    db.transactions.aggregate([
    {
        $match:{
        Transaction_Location:{$ne: "$Customer_Home_Location"},
        Distance_From_Home: {$gt:200}
    }
    },
    {
        $group:{
            _id:null,
            nb_transac : {$sum:1},
            nb_fraudes: {$sum:{$cond:{if: {$eq: ["$Fraud_Label","Fraud"]},then:1,else:0}}}
    }
    },
    {
        $project:{
            _id:0,
            nb_transac:1,
            nb_fraudes:1,
            taux_fraude: { $multiply : [{
                $divide: ["$nb_fraudes","$nb_transac"]},
                100
                ] 
            }
	    }
    }])

//3.3.1 Identifiez les 10 marchands (Merchant_ID) avec le montant total de transactions frauduleuses le plus élevé. 
    // Pour chaque marchand, calculez :
        // Le montant total des fraudes
        // Le nombre de fraudes
        // Le montant moyen par fraude
        db.transactions.aggregate([{
        $group:{
            _id:"$Merchant_ID",
            nb_fraudes: {$sum:{$cond:{if: {$eq: ["$Fraud_Label","Fraud"]},then:1,else:0}}},
            montant_total_fraude: {$sum:{$cond:{if: {$eq: ["$Fraud_Label","Fraud"]},
                                                then:"$Transaction_Amount (in Million)",
                                                else:0}}}
        }
        },{
        $project:{
            _id:1,
            nb_fraudes:1,
            montant_total_fraude:1,
            montant_moyen_fraude: {$cond:{if :{ $eq: ["$nb_fraudes",0]},
                                        then:0,
                                        else:{$divide: ["$montant_total_fraude","$nb_fraudes" ]}}}
        }
        },{
        $sort:{nb_fraudes:-1}       
        },{
        $limit:10
        }])

// Trouvez les catégories de marchands (Merchant_Category) où les clients utilisent préférentiellement des cartes de crédit vs des cartes de débit.
    // Présentez les résultats avec le ratio crédit/débit pour chaque catégorie
    db.transactions.aggregate([{
        $group:{
            _id:"$Merchant_Category",
            nb_credit: {$sum:{$cond:{if: {$eq: ["$Card_Type","Credit"]},
                                    then:1,
                                    else:0}}},
            nb_debit: {$sum:{$cond:{if: {$eq: ["$Card_Type","Debit"]},
                                    then:1,
                                    else:0}}}
        }
        },{
        $project:{
            _id:1,
            nb_credit:1,
            nb_debit:1,
            ratio_credit_debit: {$cond:{if :{ $eq: ["$nb_debit",0]},
                                        then:"Infini",
                                        else:{$divide: ["$nb_credit","$nb_debit" ]}}}
        }
    }])

// 3.4.1 Identifiez les clients dont le montant de transaction actuel dépasse de plus de 300% leur montant moyen de transaction (Avg_Transaction_Amount).
    db.transactions.aggregate([{
    $match:{
        $expr:{
        $gt:['$Avg_Transaction_Amount (in Million)', {$multiply:['$Transaction_Amount (in Million)',3]}]}},
    },{
    $group:{
        _id:'$Customer_ID',
        nb_300x_transac : {$sum:1},
        nb_fraudes: {$sum:{$cond:{if: {$eq: ["$Fraud_Label","Fraud"]},then:1,else:0}}}
    }
    },{
    $project:{
        _id:1,
        nb_300x_transac :1,
        nb_fraudes:1,
        taux_fraude: { $multiply : [{
                    $divide: ["$nb_fraudes","$nb_300x_transac"]},
                    100
                    ] 
                }
    }
    }])
    // Quel est le taux de fraude pour ces "transactions exceptionnelles" ?
    db.transactions.aggregate([{
    $match:{
        $expr:{
        $gt:['$Avg_Transaction_Amount (in Million)', {$multiply:['$Transaction_Amount (in Million)',3]}]}},
    },{
    $group:{
        _id:'null',
        nb_300x_transac : {$sum:1},
        nb_fraudes: {$sum:{$cond:{if: {$eq: ["$Fraud_Label","Fraud"]},then:1,else:0}}}
    }
    },{
    $project:{
        _id:1,
        nb_300x_transac :1,
        nb_fraudes:1,
        taux_fraude: { $multiply : [{
                    $divide: ["$nb_fraudes","$nb_300x_transac"]},
                    100
                    ] 
                }
    }
    }])
    // Le taux de fraude est de : 4.355635383924563%
    {
    _id: 'null',
    nb_300x_transac: 2227,
    nb_fraudes: 97,
    taux_fraude: 4.355635383924563
    }

//  3.4.2 Trouvez les transactions où le client a utilisé un nouveau marchand (Is_New_Merchant) ET où c'est une transaction internationale. 
    // Analysez si ces facteurs combinés sont des indicateurs forts de fraude.
    db.transactions.aggregate([{
    $match:{
        Is_New_Merchant:true,
        Is_International_Transaction: true
    }
    },{
    $group:{
            _id:'null',
            nb_transac : {$sum:1},
            nb_fraudes: {$sum:{$cond:{if: {$eq: ["$Fraud_Label","Fraud"]},then:1,else:0}}}
        }
    },{
    $project:{
        _id:0,
        nb_transac :1,
        nb_fraudes:1,
        taux_fraude: { $multiply : [{
                    $divide: ["$nb_fraudes","$nb_transac"]},
                    100
                    ] 
                }
    }
    }])
    // Resulatat : Ce est un indicateur fort de fraude, le taux de fraude est d'environ 6.38%, un peu élévé donc c'est siognificatif.
    {
        nb_transac: 12598,
        nb_fraudes: 804,
        taux_fraude: 6.381965391331958
    }

// 3.4.3 Créez une requête qui identifie les "transactions suspectes" selon les critères suivants (au moins 3 doivent être vrais) :
    // Montant > 2x la moyenne du client
    // Transaction à heure inhabituelle
    // Nouveau marchand
    // Transaction internationale
    // Distance du domicile > 100 km
    // Plus de 5 transactions dans la journée
        //Combien de transactions correspondent ? Quel est leur taux de fraude ?
        db.transactions.aggregate([
        {
            $match: {
            $expr: {
                $gte: [{        // On mets une condition si l'ensemble des conditions est plus grdn ou égal à 3 aloros on est bon
                $add: [
                    {$cond:{ if: {$gt:['$Transaction_Amount (in Million)', {$multiply:['$Avg_Transaction_Amount (in Million)',2]}]},then:1,else:0}},
                    {$cond:{ if: {$eq:["$Unusual_Time_Transaction",true]},then:1,else:0}},
                    {$cond:{ if: {$eq:["$Is_New_Merchant",true]},then:1,else:0}},
                    {$cond:{ if: {$eq:["$Is_International_Transaction",true]},then:1,else:0}},
                    {$cond:{ if: {$gt:["$Distance_From_Home",100]},then:1,else:0}},
                    {$cond:{ if: {$gt:["$Daily_Transaction_Count",10]},then:1,else:0}}
                ]
            },3]
            }
        }
        }])

//------------------------------------------------------------------
//                         PARTIE 4
//-----------------------------------------------------------------
//  4.1.1 Exécutez la requête suivante et analysez ses performances avec.explain("executionStats") :
    db.transactions.find({
    'Transaction_Amount (in Million)': { $gt: 5 },
    Fraud_Label: "Fraud",
    Is_International_Transaction: true
    }).explain("executionStats")
    // Notez les métriques suivantes :
        // executionTimeMillis :41      
        // totalDocsExamined : 50000
        // nReturned : 679
        // Le stage utilisé (COLLSCAN ou IXSCAN) : COLLSCAN
    
    // Dans le dossier ScreenShots


// 4.1.2 Sans créer d'index, proposez 3 requêtes fréquentes dans un système de détection de fraude en temps réel.
    // Analysez leurs performances actuelles
    db.transactions.aggregate([{
    $match:{
        $expr: {
        $gt: [
            "$Transaction_Amount (in Million)",
            { $multiply: ["$Avg_Transaction_Amount (in Million)", 3] }
        ]
        }
    }  
    }]).explain("executionStats")
    // executionTimeMillis :40      
    // totalDocsExamined : 50000
    // nReturned : 10102
    // Le stage utilisé (COLLSCAN ou IXSCAN) : COLLSCAN

    db.transactions.find({
        "Transaction_Location": {$ne:"$Customer_Home_Location"},
        Distance_From_Home: { $gt: 100 }
    }).explain("executionStats")
    // executionTimeMillis :41      
    // totalDocsExamined : 50000
    // nReturned : 41625
    // Le stage utilisé (COLLSCAN ou IXSCAN) : COLLSCAN

    db.transactions.aggregate([{ 
    $match: { Fraud_Label: "Fraud" } 
    },{
    $group: { _id: "$Customer_ID", count: { $sum: 1 } } 
        }
    ]).explain("executionStats")
    // executionTimeMillis : 25      
    // totalDocsExamined : 50000
    // nReturned : 2384
    // Le stage utilisé (COLLSCAN ou IXSCAN) : COLLSCAN

    // Dans le dossier ScreenShots


//  4.2.1Créez un index sur le champ Fraud_Label. 
    // Ré-exécutez la requête de la question 4.1.1 et comparez les performances. Quelle amélioration observez-vous ?
    // Notez les métriques suivantes :
        // executionTimeMillis : 5      
        // totalDocsExamined : 2423
        // nReturned : 679
        // Le stage utilisé (COLLSCAN ou IXSCAN) : IXSCAN
    // Dans le dossier ScreenShots

// 4.2.2 En vous basant sur la règle ESR (Equality, Sort, Range), créez un index composé optimal pour cette requête
    db.transactions.createIndex({
        Customer_ID:1,
        Transaction_Date:-1,
        'Transaction_Amount (in Million)':1
    })
    // Justifiez l'ordre des champs dans votre index
    // Customer_ID en premier car c'est une égalité (E), Transaction_Date en deuxieme car c'est un sort,un tri (S), Transaction_Amount en dernier car c'est une range (R) => ESR

// 4.2.3 Créez un index qui optimise les recherches par localisation ET catégorie de marchand.
    // Testez son efficacité sur une requête pertinente
    db.transactions.aggregate([{
        $match:{
            Transaction_Location:{
            $in: ['Singapore','Paris']
            } ,
            Merchant_ID: {$gt:50000}
        }
    }]).explain('executionStats')
    // Avant l'index : 
    // nReturned: 2799,
    // executionTimeMillis: 27,
    // totalDocsExamined: 50000,
    //   stage: 'COLLSCAN',

    // Apres l'index suivant : 
    db.transactions.createIndex({
      Transaction_Location:1,
      Merchant_ID:1
    })

    // nReturned: 2799,
    // executionTimeMillis: 6,
    // totalDocsExamined: 2799,
    //   stage: 'FETCH',
    // Dans le dossier ScreenShots


// 4.2.4 Le champ IP_Address doit être unique pour des raisons de sécurité. 
    // Créez l'index approprié. 
    // Que se passe-t-il s'il existe des doublons ? Comment gérer cette situation ?
    // Il existe des doublosn à la valeur null qu'on peut voir grace a cette requête: (j'ai fais la requête ANONYMIZED apres car elle a été modifiées après que j'ai fais cette question)
    db.transactions.aggregate([{
    $group:{
        _id:"$IP_Address",
        nb_adress: {$sum:1}
    }
    },{
    $sort:{nb_adress:-1}
    }])
    //Ensuite on voit que les doublons ont la valeur null donc on pourrait concatener la chaine de caractère null avec l'ID de la Transaction qui doit normalement être unique.
    db.transactions.updateMany({
    IP_Address:null
    },[{
    $set:{
        IP_Address: {$concat:["null",{$toString:"$Transaction_ID"}]}
        }
        }]
    )
    //OIn créer ensuite l'index unique qui était en erreyr precedemment a cause des doublons :
    db.transactions.createIndex(
    {IP_Address:1},
    {unique:true}
    )

// 4.3.1 Créez un index partiel qui indexe uniquement les transactions frauduleuses avec un montant supérieur à 1 million. 
    // Expliquez pourquoi ce type d'index est utile
    db.transactions.createIndex(
        {Fraud_Label:1},
        {partialFilterExpression:{Fraud_Label:'Fraud','Transaction_Amount (in Million)':{$gt:1}},
        name:"Transaction_Frauduleuse"}
    )
    // Ce type d'index est utile car il permet d'optimiser les requêtes avec un filtrage spécifigiqe
    // Ca permet aussi de gagner de l'espace de stockage qu'un index sans filtre

// 4.3.2 Certains clients n'ont pas de Previous_Fraud_Count (champ manquant). 
    // Créez un index sparse approprié pour ce champ. 
    db.transactions.createIndex(
        {Previous_Fraud_Count:1},
        {sparse:true}
    )
    // Quelle est la différence avec un index normal ?
    // L'index normal ne va pas ignorer les documents avce ce champ manquant donc ce type d'index permet de gagner du temps d'execution

// 4.3.3 Listez tous les index de votre collection avec leurs tailles. 
    db.transactions.aggregate({
        $indexStats:{}
    })
    // Identifiez s'il existe des index inutilisés ou redondants.
    // L'index partiel "Transaction_Frauduleuse" peut être redondante par rapport à l'index Fraud_Label
    // Proposez un nettoyage
    db.transactions.dropIndex("Transaction_Frauduleuse")

// 4.4.1 Créez un index qui permet d'exécuter cette requête en tant que "covered query" (requête couverte) :
    // db.transactions.find(
    // { Customer_ID: "CUST0012345" },
    // { Customer_ID: 1, Transaction_Amount: 1, Transaction_Date: 1, _id: 0 }
    // )
    db.transactions.createIndex({
        Customer_ID:1,
        'Transaction_Amount (in Million)':1,
        Transaction_Date:1
    })

    // Vérifiez avec .explain() que totalDocsExamined est à 0.
    // Dans le dossier ScreenShots

//------------------------------------------------------------------
//                         PARTIE 5
//-----------------------------------------------------------------
// 5.1.1 Créez un pipeline d'agrégation qui calcule, pour chaque type de carte (Card_Type), le montant total des transactions, le montant moyen, et le nombre de transactions. 
    // Triez par montant total décroissant
    db.transactions.aggregate([
    {
        $group:{
        _id:"$Card_Type",
        nb_Transac : {$sum:1},
        montant_total: {$sum:"$Transaction_Amount (in Million)"},
        }
    },
    {
        $project:{
        _id:1,
        nb_Transac:1,
        montant_total:1,
        montant_moyen: {$divide:["$montant_total","$nb_Transac"]}
        }
    },
    {
        $sort:{montant_total:-1}
    }
    ])

// 5.1.2 Calculez pour chaque catégorie de marchand :
    // Le nombre total de transactions
    // Le nombre de fraudes
    // Le taux de fraude (en %)
    // Le montant moyen des fraudes
    // Affichez uniquement les catégories avec un taux de fraude supérieur à 10%
    db.transactions.aggregate([
    {
        $group:{
        _id:"$Merchant_Category",
        nb_transac:{$sum:1},
        nb_fraude:{$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:1,else:0}}},
        montant_fraude: {$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:"$Transaction_Amount (in Million)",else:0}}}
        }
    },
    {
        $project:{
        _id:1,
        nb_transac:1,
        nb_fraude:1,
        montant_moyen:{$divide:["$montant_fraude","$nb_fraude"]},
        taux_fraude:{$multiply:[{$divide:["$nb_fraude","$nb_transac"]},100]}
        }
    },
    {
        $match:{
        taux_fraude:{$gte:10}
        }
    }
    ])

//  5.1.3 Identifiez les 20 clients ayant le solde de compte le plus élevé (Account_Balance). 
    // Pour chacun, affichez leur Customer_ID, leur solde, et le nombre total de leurs transactions.
    db.transactions.aggregate([{
        $group:{
            _id:"$Customer_ID",
            nb_transac:{$sum:1},
            account_balance:{$max:"$Account_Balance (in Million)"}    
        }
        },{
            $project:{
                _id:1,
                nb_transac:1,
                account_balance:1
            }
        },{
        $sort:{account_balance:-1}
        },{
        $limit:20
    }])

// 5.2.1 Créez une analyse hebdomadaire des fraudes : pour chaque semaine, calculez :
    // Le nombre total de transactions
    // Le nombre de fraudes
    // Le montant total des fraudes
    // Le montant moyen par transaction frauduleuse
    db.transactions.aggregate([{
    $group:{
        _id:{$week:"$Transaction_Date"},
        nb_transac:{$sum:1},
        nb_fraude:{$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:1,else:0}}},
        montant_fraude: {$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:"$Transaction_Amount (in Million)",else:0}}}
    }
    },{
    $project:{
        _id:1,
        nb_transac:1,
        nb_fraude:1,
        montant_fraude:1,
        montant_moyen:{$cond:{if :{ $eq: ["$nb_fraude",0]},
                                            then:"Aucune Fraude",
                                            else:{$divide: ["$montant_fraude","$nb_fraude" ]}}}
    }
    }])

//  5.2.2 Analysez le comportement des clients selon leur historique de fraude :
    // Groupe 1 : Previous_Fraud_Count = 0 (clients propres)
    // Groupe 2 : Previous_Fraud_Count = 1-2 (risque modéré)
    // Groupe 3 : Previous_Fraud_Count > 2 (haut risque)
    // Pour chaque groupe, calculez le taux de fraude actuel et le montant moyen des transactions
    db.transactions.aggregate([{
        $group:{
            _id:{$switch:{              // On utilise un switch afin de savoir dans quel groupe se trouvera le document, si le documeznt n'a pas de previous fraud count (null) alors on le mets dans le groupe propre
            branches: [
                {case: {$eq :["$Previous_Fraud_Count",0]}, then: "Groupe Propre"},
                {case: {$in :["$Previous_Fraud_Count",[1,2]]}, then: "Groupe Modéré"},
                {case: {$gte :["$Previous_Fraud_Count",2]}, then: "Groupe Risqué"}
            ],
            default:"Groupe Propre"}},
            nb_transac:{$sum:1},
            nb_fraude:{$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:1,else:0}}},
            montant_fraude: {$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:"$Transaction_Amount (in Million)",else:0}}}
        }
        },{
        $project:{
            _id:1,
            nb_transac:1,
            nb_fraude:1,
            montant_fraude:1,
            montant_moyen:{$cond:{if :{ $eq: ["$nb_fraude",0]},
                                                then:"Aucune Fraude",
                                                else:{$divide: ["$montant_fraude","$nb_fraude" ]}}},
            taux_fraude:{$cond:{if :{ $eq: ["$nb_transac",0]},
                                            then:"Aucune Trasaction",
                                            else:{$multiply:[{$divide: ["$nb_fraude","$nb_transac" ]},100]}}}
        }
    }])
    // condition dans le if car certain ont 0 fraude donc division par 0 impossible (Groupe risqué :0 personne donc 0 transaction donc 0 fraudes)

// 5.2.3 Créez un pipeline qui identifie les "heures de pointe de fraude". Pour chaque heure de la journée (0-23h) :
    // Calculez le ratio (fraudes/transactions totales). 
    // Identifiez les 5 heures les plus risquées.
    db.transactions.aggregate([{
        $group:{
            _id:{$substr:["$Transaction_Time",0,2]},
            nb_transac:{$sum:1},
            nb_fraude:{$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:1,else:0}}},
        }
        },{
        $project:{
            _id:1,
            nb_transac:1,
            nb_fraude:1,
            ratio:{$cond:{if :{ $eq: ["$nb_transac",0]},
                                                then:"Aucune Fraude",
                                                else:{$multiply:[{$divide: ["$nb_fraude","$nb_transac" ]},100]}}}
        }
        },{
        $sort:{ratio:-1}
        },{
        $limit:5
    }])

//  5.3.1 Créez une collection merchants contenant des informations fictives sur au moins 10 marchands (Merchant_ID, nom, adresse, catégorie, date d'ouverture).
    // Puis créez un pipeline qui joint les transactions avec les informations des marchands et affiche un rapport complet pour les transactions frauduleuses.
    db.transactions.aggregate([{
        $match:{
            Fraud_Label:'Fraud',
        }
        },{
        $lookup:{
            from:"merchants",
            localField:"Merchant_ID",
            foreignField:"Merchant_ID",
            as:"Merchant_info"
        }
        },{
        $sort:{Merchant_info:-1}
    }])

//  5.3.2 Créez une collection customers avec des informations fictives sur les clients. 
    // Créez ensuite un pipeline qui génère un "profil de risque client" comprenant :
        // Informations client de base
        // Nombre total de transactions
        // Nombre de fraudes historiques
        // Montant moyen de transaction
        // Score de risque calculé
        db.transactions.aggregate([{
            $lookup:{
                from:"costumers",
                localField:'Customer_ID',
                foreignField:"Customer_ID",
                as:"profil_client"
            }
            },{
            $group:{
                _id:"$Customer_ID",
                nb_transac:{$sum:1},
                nb_fraude_historique:{$max:"$Previous_Fraud_Count"},
                montant_total:{$sum:'$Transaction_Amount (in Million)'},
                montant_total_fraude:{$sum:{$cond:{if:{$eq:['$Fraud_Label','Fraud']},then:'$Transaction_Amount (in Million)',else:0}}},
              	profil_client:{$first:"$profil_client"}
            }
            },{
  						$project:{
                _id:1,
                nb_transac:1,
                nb_fraude_historique:1,
                montant_total:1,
                montant_moyen_transaction:{$cond:{if :{ $eq: ["$nb_transac",0]},
                                                then:"Aucune Transac",
                                                else:{$divide: ["$montant_total","$nb_transac" ]}}},
                score_risque:{$cond:{if :{ $eq: ["$nb_transac",0]},
                                                then:"Aucune Transac",
                                                else:{$multiply:[{$divide: ["$nb_fraude_historique","$nb_transac" ]},100]}}},
                profil_client:1
              }},{
            $sort:{profil_client:-1}
        }])
    
//  5.4.1 Créez un pipeline qui identifie les transactions ayant un "score de suspicion" élevé basé sur la combinaison de facteurs suivants (attribuez des points) :
    // Transaction internationale (+3 points)
    // Nouveau marchand (+2 points)
    // Heure inhabituelle (+2 points)
    // Distance > 100km (+2 points)
    // Montant > 2x moyenne client (+3 points)
    // Failed_Transaction_Count > 0 (+1 point par échec)
    // Affichez les 50 transactions avec le score le plus élevé
    db.transactions.aggregate([{
        $addFields:{
        score_suspicion:{
        $add:[
            {$cond:{if:{$eq:["$Is_New_Merchant",true]},then:2,else:0}},
            {$cond:{if:{eq:["$Is_International_Transaction",true]},then:3,else:0}},
            {$cond:{if:{$eq:["$Unusual_Time_Transaction",true]},then:2,else:0}},
            {$cond:{if:{$gt:["$Distance_From_Home",100]},then:2,else:0}},
            {$cond:{if:{$gt:['$Transaction_Amount (in Million)',{$multiply:['$Avg_Transaction_Amount (in Million)',2]}]},then:2,else:0}},
            "$Failed_Transaction_Count"
        ]}}
        },{
        $sort:{score_suspicion:-1}
        },{
        $limit:50
    }])
    // Vérifiez combien sont réellement frauduleuses.  2 uniquement
// 5.4.2 Créez une vue matérialisée (collection calculée avec $out ou $merge) nommée daily_fraud_stats qui agrège les statistiques quotidiennes :
    // Date
    // Nombre de transactions
    // Nombre de fraudes
    // Montant total des fraudes
    // Taux de fraude
    // Top 3 des catégories de marchands par nombre de fraudes
    db.transactions.aggregate([{
        $group:{
            _id:{date:"$Transaction_Date", merchant_type:"$Merchant_Category"},
            nb_transac:{$sum:1},
            nb_fraude:{$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:1,else:0}}},
            montant_fraude: {$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:"$Transaction_Amount (in Million)",else:0}}}
        }},{
        $sort:{"_id.date":1,nb_fraude:-1}
        },{
        $group:{
            _id:"$_id.date",
            nb_transac_total:{$sum:"$nb_transac"},
            nb_fraude_total:{$sum:"$nb_fraude"},
            montant_fraude_total:{$sum:"$montant_fraude"},
            type_merchant:{$push:"$_id.merchant_type"}          // On mets la categorie du marchand dans un tableau pour pouvoir afficher ensuite les 3 premier
        }
        },{
        $project:{
            _id:0,
            Date:"$_id",
            nb_transac_total:1,
            nb_fraude_total:1,
            montant_fraude_total:1,
            taux_fraude:{$cond:{if :{ $eq: ["$nb_transac_total",0]},
                                                    then:"Aucune Trasaction",
                                                    else:{$multiply:[{$divide: ["$nb_fraude_total","$nb_transac_total" ]},100]}}},
            top_3_merchants: {$slice:["$type_merchant", 3]}         // On affiche les 3 premiers uniquement
        }},{
            $out:"daily_fraud_stats"        // On envoie les resultats dans une nouvelle collection
    }])


//------------------------------------------------------------------
//                         PARTIE 6
//-----------------------------------------------------------------
// 6.1.1 Créez une requête qui identifie les "fraudes en série" : des clients ayant effectué au moins 3 transactions frauduleuses dans une fenêtre de 7 jours. 
    // Pour chaque client, affichez :
    // Customer_ID
    // Nombre de fraudes dans la période
    // Montant total des fraudes
    // Dates des fraudes
    db.transactions.aggregate([{
        $match: {Fraud_Label: "Fraud"}
        },{
        $sort:{Customer_ID:1,Transaction_Date:1}
        },{
        $group:{
            _id:"$Customer_ID",
            date_fraude:{$push:"$Transaction_Date" },
            montant_fraude_total:{$sum:"$Transaction_Amount (in Million)"},
        }},{
        $addFields:{
            is_7_jours:{
                $filter:{                                                                       // On parcours le tableau des dates, on parcours l tableau une nouvelle fois  on compare si notre date a d'autres date dans la meme semaine si oui on l garde   
                input: "$date_fraude",
                as: "date1",
                cond:{$gte:[{$size:{$filter:{                                                   // Et on compare la taillel du tableau gardé à la fin  de la condition à 3 pour savoir s'il y a binen 3 dates consecutives
                    input:"$date_fraude",
                    as:"date2",
                    cond:{$and:[{$gte:["$$date2", "$$date1"]},{$lte:["$$date2",{$add:["$$date1",1000*60*60*24*7]}]}]}       // On lui rajoute une semaine
                        }}},3]}
                    }
            }}},{
        $match:{"is_7_jours":{$exists:true}}},
        {$addFields:{nb_fraude_periode:{$size:"$is_7_jours"}}
        },{
            $project:{
            _id: 0,
            Customer_ID: "$_id",
            nb_fraude_periode: 1,
            montant_fraude_total: 1,
            date_fraude: 1,
        }}
    ])

// 6.1.2 Identifiez les "patterns de blanchiment" potentiels : séquences de transactions d'un même client avec :
    // Montants croissants (chaque transaction > précédente)
    // Toutes dans la même catégorie de marchand
    // Au moins 4 transactions dans la séquence
    // Montant total de la séquence > 20 millions
    db.transactions.aggregate([{
        $sort: {Customer_ID:1, Merchant_Category:1, Transaction_Date:1 }
        },{
        $group:{
            _id:{
                client:"$Customer_ID",
                merchant:"$Merchant_Category"
            },
            nb_transac:{$sum:1},
            montant:{$push:"$Transaction_Amount (in Million)"},
            montant_total:{$sum:"$Transaction_Amount (in Million)"}
        }},{
        $match:{
            nb_transac:{$gte:4},
            montant_total:{$gt:20}
        }},{
        $addFields:{
            montants_tri:{$sortArray:{input:"$montant",sortBy:1}},                              // On mets le tableau des montant dans l'ordre croissant
        }},{
        $addFields:{
            is_sequence:{$cond:{if:{$eq:["$montant","$montants_tri"]},then:true,else:false}}    // On ompare le tableau trié, si c'est le m^me lors il y a bien une séquence
        }},{
        $match:{is_sequence:true}
        },{
        $project:{
            _id:0,
            Customer_ID:"$_id.client",
            Merchant_Category:"$_id.merchant",
            nb_transac:1,
            montant_total:1,
            montant:1,
    }}])

// 6.2.1 Optimisez au maximum cette requête fréquente du système de détection temps réel :
     db.transactions.find({
     Customer_ID: 25266,
     Transaction_Date: {$gte: ISODate("2025-01-01"),$lte: ISODate("2025-12-31") },
     Fraud_Label: "Fraud"
    }).sort({'Transaction_Amount (in Million)': -1 }).limit(10)

    // Créez les index nécessaires et documentez l'amélioration de performance avec des chiffres précis (avant/après).
    
    // Avant :     nReturned: 10,       // Index préexistant
        // executionTimeMillis: 4,
        // totalKeysExamined: 2423,
        // totalDocsExamined: 2423,
        // executionStages: {
        //   isCached: false,
        //   stage: 'SORT',

    // Index :
    db.transactions.createIndex({
        Customer_ID:1,
        Fraud_Label:1,
        'Transaction_Amount (in Million)':-1,
        Transaction_Date:1
    },{partialFilterExpression:{Fraud_Label:'Fraud',Transaction_Date:{$gte: ISODate("2025-01-01"),$lte: ISODate("2025-12-31")}}})

    // Après : nReturned: 1,
    // executionTimeMillis: 2,
    // totalKeysExamined: 2,
    // totalDocsExamined: 1,
    // executionStages: {
    //   isCached: false,
    //   stage: 'LIMIT',

// 6.2.2 Le système doit répondre en moins de 10ms à cette question : "Ce client a-t-il déjà commis une fraude ?".
    // Créez une stratégie d'indexation et de requête optimale. Mesurez le temps de réponse.
    // Requête Utilisé : 
        db.transactions.find({
            Customer_ID: 25266,
            Fraud_Label: "Fraud"
        })
        // Avant Index : 
        //     nReturned: 1,
        // executionTimeMillis: 15,
        // totalKeysExamined: 0,
        // totalDocsExamined: 50000,
        // executionStages: {
        //   isCached: false,
        //   stage: 'COLLSCAN',

        // Index :
        db.transactions.createIndex(
            {Customer_ID:1},
            {partialFilterExpression:{Fraud_Label:"Fraud"}})

        // Après Index :
        //     nReturned: 1,
        // executionTimeMillis: 1,
        // totalKeysExamined: 1,
        // totalDocsExamined: 1,
        // executionStages: {
        //   isCached: false,
        //   stage: 'FETCH',

//6.3.1 Créez une vue public_transactions qui masque les informations sensibles (IP_Address, Device_ID, Customer_Home_Location) mais garde les informations nécessaires pour l'analyse de fraude.
    // Cette vue ne doit montrer que les transactions des 30 derniers jours.
    db.createView(
    "public_transactions",
    "transactions",
    [{
        $match:{Transaction_Date:{$gte: new Date(new Date()-1000*60*60*24*30)}}  // Calcul milisecondes *secoindes*minutes * heures * jours
    },{
        $project: {
            IP_Address: 0,
            Device_ID: 0,
            Customer_Home_Location: 0
        }
    }])

//  6.3.2 Créez une vue fraud_summary_by_merchant_category qui affiche pour chaque catégorie de marchand un résumé agrégé (sans révéler les transactions individuelles).
    db.createView(
    "fraud_summary_by_merchant_category",
    "transactions",
    [
        {
        $group:{
            _id: "$Merchant_Category",
            nb_transac:{$sum:1},
            nb_fraude:{$sum:{$cond:[{$eq:["$Fraud_Label","Fraud"]},1,0]}},
            montant_fraude:{$sum:{$cond:[{$eq:["$Fraud_Label","Fraud"]},"$Transaction_Amount (in Million)",0]}}
        }},{
        $project: {
            _id:0,
            Merchant_Category:"$_id",
            nb_transac:1,
            nb_fraude:1,
            montant_fraude:1,
            taux_fraude:{$cond:{if:{$eq:["$nb_transac",0]},
                                then:0,
                                else:{$multiply:[{$divide:["$nb_fraude","$nb_transac"]},100]}}}
    }}])

//------------------------------------------------------------------
//                         PARTIE 7.2
//-----------------------------------------------------------------
// Proposez la structure d'un dashboard de monitoring pour l'équipe Risk Management. 
    // Pour chaque métrique, fournissez la requête MongoDB correspondante :
        // Nombre de transactions frauduleuses dans les dernières 24h
        db.transactions.countDocuments({
            Fraud_Label:'Fraud',
            Transaction_Date:{$gte:new Date(new Date()-1000*60*60*24)}
        })

        // Top 5 des catégories de marchands à risque (cette semaine)
        db.transactions.aggregate([{
            $match: {
                Fraud_Label:"Fraud",
                Transaction_Date: {$gte:new Date(new Date()-1000*60*60*24*7)}
            }},{
            $group:{
                _id: "$Merchant_Category",
                nb_fraude:{$sum:1}
            }},{
            $sort:{nb_fraude:-1}
            },{
            $limit: 5
        }])

        // Liste des clients avec score de risque critique
        db.transactions.aggregate([{
            $group:{
                _id:"$Customer_ID",
                score_risque:{$sum:{$cond:{if:{$eq:["$Fraud_Label","Fraud"]},then:1,else:0}}}
            }},{
            $sort:{score_risque:-1}
            },{
            $project:{
                _id:0,
                Customer_ID:"$_id",
                score_risque:1
            }
        }])
        
        // Montant total des fraudes détectées (aujourd'hui vs hier)
        db.transactions.aggregate([{
            $facet:{
                fraude_ojd:[
                {$match:{Fraud_Label:'Fraud', Transaction_Date:{$gte:new Date(new Date()-1000*60*60*24), $lte:new Date()}}},
                {$group:{_id:null,nb_fraude:{$sum:1}}}
                ],
                fraude_hier:[
                {$match:{Fraud_Label:'Fraud', Transaction_Date:{$gte:new Date(new Date()-1000*60*60*24*2), $lte:new Date(new Date()-1000*60*60*24)}}},
                {$group:{_id:null,nb_fraude:{$sum:1}}}
                ]
            }
        }])

        // Taux de fraude en temps réel (glissant sur 1h)
        db.transactions.aggregate([{
            $match:{Transaction_Date:{$gte:new Date(new Date()-1000*60*60)}}
            },{
            $group:{
                _id:null,
                nb_fraude:{$sum:{$cond:{if:{$eq:["$Fraud_Label","Fraud"]},then:1,else:0}}},
                nb_transac:{$sum:1}
            }},{
            $project:{
                _id:0,
                nb_fraude:1,
                nb_transac:1,
                taux_fraude:{$cond:{if:{$eq:["$nb_transac",0]},
                                            then:0,
                                            else:{$multiply:[{$divide:["$nb_fraude","$nb_transac"]},100]}}}
        }}])