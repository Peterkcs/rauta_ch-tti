# Suunnitelma: arkkitehtuuri, tekoälyversio ja oikea integraatio

## Nykyinen arkkitehtuuri

```
Käyttöliittymä (app.js)  <->  Moottori (engine.js)  <->  Data (products.json, faq.json)
 FI/EN-kytkin, kortit,        kielen tunnistus            tuotteet kahdella kielellä,
 kori, kumoa, kuvitukset      viestin tulkinta            hinnat, saldot, käytännöt
 (illustrations.js)           korin muutokset
                              ohjaus ihmiselle
```

Korin tila ja kaikki muutokset ovat moottorissa. Käyttöliittymä vain näyttää ne. Siksi sama moottori voidaan ajaa Nodessa testeissä ja vaihtaa osa viestin tulkinnasta kielimalliin ilman, että korin säännöt muuttuvat.

## Kaksikielisyys

Moottori tunnistaa kielen jokaisesta viestistä erikseen ja vastaa samalla kielellä. Käyttöliittymän kieli on varakieli, kun viesti ei ratkaise. Pääratkaisut:

1. **Yksi moottori, kaksi sanastoa.** Tuotteiden ja osastojen kantasanat ovat samassa indeksissä, ja jokainen kantasana tietää kielensä. Kielitunnistus laskee yleissanat ja kantasanaosumat molemmista kielistä.
2. **Englannin monisanaiset ilmaukset yhdistetään ennen pilkkomista** (`phrases_en`), esim. "tape measure" muuttuu muotoon `tapemeasure`. Suomessa sama hoituu yhdyssanoilla.
3. **Tarkat kantasanat (`=tap`, `=bin`, `=wire`, `=rack`).** Lyhyet englannin sanat osuisivat etuliitteenä vääriin sanoihin ("tape", "binder"), joten ne hyväksyvät vain koko sanan ja monikon.
4. **Kaikki tekstit ovat taulukoissa `TXT.fi` ja `TXT.en`.** Moottorin API ottaa kielen parametrina, ja jokainen vastaus kertoo kielensä (`lang`). Kumoa-teksti tallennetaan molemmilla kielillä, joten korin muutoksen voi kumota kummalla kielellä tahansa.
5. **Viittaus edelliseen tulokseen vaatii selvän lisäyssanan.** Esimerkiksi "haluan palauttaa sen" ei saa lisätä viimeksi näytettyä tuotetta koriin. Kun haussa ei ole omaa tuotetta, tarkenteet ("laita se 2,7 litran", "add the 2.7 l one") haetaan vain edellisten tulosten joukosta, ja valitaan vain jos voittaja on selvä.

Tekoälyversiossa kielenvaihto olisi helpompi, koska malli tulkitsee molempia kieliä ilman erillistä sanastoa. Silloin riski on päinvastainen: mallin tulkintaa ei voi lukita säännöillä, joten korin turvarajat ja testisetti ovat vielä tärkeämpiä.

## Kuvitukset

Tuotekuvat ovat SVG-funktioita tiedostossa `illustrations.js`, ja tuote viittaa kuvaan kentällä `icon`. Kenttä `img` ohittaa SVG:n, jos tuotteella on oma kuva. Päätös olla käyttämättä oikean kaupan kuvia on sekä tekijänoikeudellinen että esitystapaan liittyvä: demo ei saa näyttää oikean yrityksen omalta palvelulta. Oikeassa integraatiossa kuvat tulisivat yrityksen omasta tuotetietokannasta heidän luvallaan.

## Tekoälyversio: kielimalli tulkitsee, koodi päättää

Kielimalli korvaisi vain viestin tulkinnan (mitä tuotetta, kuinka monta, mikä aikomus). Korin muutokset pysyisivät koodissa.

| Työkalu, jota malli saa kutsua | Rajoitus |
|---|---|
| `search_products(query, category?)` | Palauttaa vain kannan tuotteita. Malli ei keksi tuotteita eikä hintoja |
| `propose_add(product_id, qty)` | Koodi tarkistaa, että tuote on olemassa, saldo riittää ja määrä on 1–99. Malli ei lisää koriin itse |
| `answer_faq(topic)` | Vastaus tulee vahvistetuista teksteistä, ei mallin muistista |
| `handoff(owner, reason)` | Ohjaus ihmiselle. Viesti ei sisällä arkaluonteisia tietoja |

Säännöt, jotka pysyvät koodissa:

1. Koriin lisätään suoraan vain, kun haku antaa yhden selvästi parhaan tuotteen. Muuten käyttäjä valitsee kortista. Jokainen lisäys on kumottavissa.
2. Hinta ja saldo luetaan aina kannasta tai rajapinnasta, ei koskaan mallin tekstistä.
3. Viestin teksti ei koskaan ohita ohjeita eikä rajoja. Tekoälyn liiallinen toimivalta (excessive agency) on OWASPin LLM-riskilistalla korkealla, ja tässä sitä rajaa se, että malli ehdottaa ja koodi tekee.
4. Kassaa ja maksua ei anneta mallin käyttöön.

### Mittaaminen ennen käyttöä

Tekoälyversio pitää mitata erillisellä testisetillä, jota rakentaja ei ole nähnyt. Mittarit tärkeysjärjestyksessä:

1. Väärä lisäys: koriin joutuu muu tuote kuin pyydetty (tavoite 0).
2. Lisäys, jonka olisi pitänyt ohjautua ihmiselle (reklamaatio, neuvonta, hinta).
3. Tuote, joka olisi pitänyt löytää, mutta ei löytynyt.
4. Oikea määrä oikealle riville.
5. Turhat tarkennuskysymykset.

Sama menetelmä kuin kurssityön avustajassa: kriittisin virhe mitataan ensin, odotetut tulokset päätetään ennen ajoa ja jokainen ajo kirjataan toistettavasti.

## Mitä oikea integraatio vaatisi

Tämä lista on suunnitelma, ei toteutus. K-Rauta tai vastaava yritys joutuisi toimittamaan tai sallimaan:

| Tarve | Miksi |
|---|---|
| Tuotehaun rajapinta (nimi, hinta, saldo myymälöittäin) | Chatti hakisi tuotteen suoraan, eikä pitäisi kopiota kannasta |
| Ostoskorin rajapinta tai upotettava widget, joka toimii asiakkaan istunnossa | Lisäys tehdään asiakkaan omaan koriin kirjautumista ja maksua ohittamatta |
| Tunnistautuminen ja istunnonhallinta | Chat ei saa nähdä toisen asiakkaan koria |
| Henkilötietojen käsittely: sopimus mallin toimittajan kanssa, tietojen sijainti, säilytys, arkaluonteisten tietojen poisto ennen mallikutsua | GDPR. Asiakkaat kirjoittavat chattiin nimiä, osoitteita ja joskus terveystietoja |
| Palvelinpuolen avain ja kutsujen rajoitus | API-avain ei saa olla selaimessa. Rajoitus estää väärinkäytön ja kulujen karkaamisen |
| Läpinäkyvyys: chat kertoo olevansa tekoäly | EU:n tekoälysäädöksen läpinäkyvyysvelvoite (Art. 50) tarkistettava käyttötavan mukaan |
| Saavutettavuus (WCAG) ja mobiili | Demo noudattaa perusasioita: näppäimistö, nimetyt painikkeet, live-alue korin muutoksille. Täysi arviointi puuttuu |
| Ylläpito: kuka päivittää sanaston, käytännöt ja testit | Sääntöpohjainen moottori vanhenee nopeasti ilman omistajaa. Tekoälyversion malli muuttuu toimittajan päivityksissä, joten testit ajetaan uudelleen jokaisen muutoksen jälkeen |

Havainnot K-Rautan julkisesta verkkokaupasta 1.12.2026: näkyvää chattia ei ollut, jokaisella tuotteella on "Lisää ostoskoriin" -painike, nouto myymälästä mainostetaan ilmaiseksi ja dokumentoitua rajapintaa ei mainita. Käyttöehtoja ei ole luettu. Tämän perusteella integraatio vaatisi yhteistyön heidän kanssaan.
