// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v124';
const CACHE_TAG = 'v=124';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"b094c7f16723e92e4f4288079d05008425c038e9e0fd6e1a7c28d47e7da99b11","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"1e7e3caeeac6b3ced5bcf7c1bf364b7e70d2c208b17c6835759bb373f2a0379a","assets/club.css":"d72caeaac4035010a24b6d8b3e8533af7cd739cbbfec2345d3813103a61a87e2","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/finish.css":"dfa59c5c7aa6fbab4297449aa0e9ed442be71d07550d6c1e0e4ab0d51e8ec112","assets/first-visit.css":"e889b771d0ac34fcb5cd3ededbba6170bc34ff698c9dcf55a6cd466b1e87739d","assets/foyer.css":"21d6e92a0da4dc0c82a0e489982944e208d6ba3ae9602a0e436ed6cae5f86319","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"117ae9b5957957ada20f6a9fc185cc3135ef07797f44abfff9372cbae4949ede","assets/match.css":"555627f2cbb1e646b954ec8a00fb2bd7f4c8118b2cba7b29759fe61a39ba6441","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"d7c2fa957b441c0466392fa4fab772278c7b13dff711c49213f29ef71e768c6c","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"daac8a8bc2340408b8ab1410dd1b27fbcbc221b9c7508bd3e828b95b2231edc3","assets/pad.css":"86b2202681d673a1e8cfb430378605e17c06dd8eeebf6cf9bf2a213756eee699","assets/play-miss.css":"426f0318d7db5b09c0c17992fb5def0a19dfd9e8363a0f53c6cb8a1b17455e38","assets/players.css":"efb10522d72a2a6681424512e27ff997135d86bcbdcc1d59685713f07373018e","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"e193fb5a3526b6ba5d82b40506c43529494006e9831cc33f2abc950804bd1a32","assets/range.css":"0a3666162a3d08ca4fb62b395c695972c632793a2582ec38a656629b5d339ab5","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"273a4831ca3a259d83464a1f4bc9f2ed6fce66e5aabd3c7d9e3900d41b8e8c38","assets/scorer.css":"0d68f2079584dd1adf3f448c360919614111c2011eb20d46c947463a3974e409","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"3e429cb4bb26c2125f9afbdac24321524ec29c65b5d558d077def08e82cd8307","assets/treble-table.css":"da31d7cb10ea72892f0b4200b9087d3e2b2e9de55b9701cf89575b4641049bce","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"1efceecebcfce7ab86d8dd70746b9fb35bab0c3fad8c25230dc5963657db7548","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"686b8545ac2409e9c5d3286d745699dd46fa1d0f5c29ecc13af9d32397e176f2","src/audio/mix.mjs":"882d1a0509c9d006b739fc6cc5d7198526635a2a3be0e1eaae65e5de71be5f0c","src/audio/room.mjs":"c59b94694f076feba7dc8a6130b60fbae583b717bb39f31acfa7d058df964603","src/audio/voices.mjs":"ea7810f8fef4c1c8846a08adb862d763eb4448a0e540ce8ea89d479fd139a721","src/bots.mjs":"05bd524d349b9d52ebd7926c898e23ab126467f51d364cecdc6d24cbc1ba83b5","src/engine.mjs":"9ad2ad3c21863906e9cce5be73b9a74c863aaa3916d92f83b1b1ab9af6df7890","src/game/academy.mjs":"4dfb15e6d2afc480b2cffbca015e24d43d355a4745779c8884ac39600c9e9b56","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/calls.mjs":"d4a5a02c0fd2224d17c6146a727389d442ff840819048dd0f2e758270b5d8390","src/game/campaign.mjs":"19205d5163c01eacc26d073714fc66623234f5a8b7ca6ff95edf4da2e273b15c","src/game/chalk-duel.mjs":"fed43b36a5744ae34087abd7d8e166bd977f955a87f2316f29968a5781ee9c3d","src/game/circuit.mjs":"98dde29a05d1bd7f2ef41709469f75d23244865e3c47f5f7bc9d4a39ce107e03","src/game/commentary.mjs":"758995481b0c098db7961fb65bfbeb0b5d7d975b19add48c51b43f745fb2a97f","src/game/config.mjs":"9d634286cae2a7c424eeca49447aa5bd321ea4041bf1c221fd6438783a566ae7","src/game/delivery.mjs":"ebe0bbf6cff96977e2558f4e463fc8ba33f61b3a837a273a8ee5477cab8825b4","src/game/draws.mjs":"6efb66a299f4ff6a66c4dbdcaab94e5cac98c5a32dee9665cdfdbec8ae14b14c","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"0893cb25f30a4be8f386206469f0ed10dd93b544b6315072b90230722cc5c1a3","src/game/festival.mjs":"721d4e51e02a957ca6d485da6d490a90dd60f5a570e973b3f2c0a022636577d5","src/game/field.mjs":"7f835081cb6425e6d86f6c6a2c644dd63c2daa10ac98347f5415f94b5e7bc78d","src/game/film.mjs":"c6450b66df57abb8d46ab44ba8272931329c88b73a5dabf643c5aa289f94e896","src/game/first-visit.mjs":"e5e3209bac2024df04bf1f626e27036bc900eaa500fd7217f2eb674125a2e9de","src/game/footwork.mjs":"f11d2514cc6f9713233147a84c34f1b1036f81249b1ece6e28e8e2215a2a6399","src/game/form-book.mjs":"89b825d3aa1424bab1c78c355e2b8ccb3b630130b2d206783e3d3786d2a7ea36","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"7c388774549a9cd724eed37c23ecf1f5ebee64f0a45b394d714ccce8c38ca9fa","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"0cae7fb2a3e43c0fc9fadf7b4d8c9d958a625eb242226b310e651b291687cb4a","src/game/lessons.mjs":"29e4eb00a046cca8d0b0aa08379c55c9167cf2fec8cf549366351ce1f409f925","src/game/lie.mjs":"13c659ee2cb60c95862a04bd0cb6c6d0e448a79a1ee77fb959941b9e278dd8f0","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"81bacb6405981388575b9e86ae6409cddbfd7dcbda211e6485e9bd850be68bd7","src/game/markers.mjs":"fb1e2366be5c9fe71c7edb171711e5d27a05ee2833bb0036263eba59c4d25ca7","src/game/mastery.mjs":"27630172ffda828f33cec4605b9b2adec116f917698ef059ae2bcba3dcc99c14","src/game/orders.mjs":"d57003dcaf4b7a6974c442d788e8cf4caaa67408ac900c278972a84fded2935a","src/game/pad-input.mjs":"6a6db408f037a6d6e1575ea9cc80224a73d2c5ef2601d9e4450268125b67a62e","src/game/perfect.mjs":"77c7ccfe7bfdfa2df0b5098da1ccdc9ae7b6118d6b38c6da86a5356ea181797c","src/game/physical.mjs":"1f9e85450acf731e4e9c407799b0b38f84f83aaef3acf52d36c834de6b1e4d35","src/game/placement.mjs":"43c0f45d4548c0bb7836d7a186e7f85f103d5059b94f3c993857938b0e5491c2","src/game/play-miss.mjs":"ca860e49e4cbe5b7c15b93544c02869b2877fb58fade2f2c979a6c054281a7c9","src/game/practice-book.mjs":"3ce5458d784bc388b4260a50051255ca08e683f0fe899b0ae5c8a11561ecbe55","src/game/programme.mjs":"808ec6fac3b46d1ff19fa97929cff199c0669a1a1b7b876617f724875d8b6a88","src/game/race.mjs":"9b6156d9282289007a765d971fea8d0f378dbfd379dabf57b957b20159ad4a69","src/game/range.mjs":"5b1fe4d93dab303fb7690c70d0d18cb56a2ea91b3dd02539e65b57daad9b1683","src/game/review.mjs":"6c2819fa0888beede0619338784b06f1a8dfe808143bd76a3133e81dfc071295","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"73dcdae70a01db93976a49a37565bf840fb2ce34ffcf6b0b621fe2d64d56f53a","src/game/route-book.mjs":"a4d8f3f61f5c569780356912745a4862708f6314c3c656ab3d4d1db84bb90ddd","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"c804f8fbc0ce9d0c7784e3b61988dd6ac60866de5e65bb012db786b93a2ae866","src/game/same-double.mjs":"ba2d9f21da76a6025b730f84f28f6f00badedb4fb61998b93886c683bc0836cf","src/game/scorecard.mjs":"3cdb2e58455534268d8110f6abb416422a3d2b7418ef4be1bb8929535c4c2e00","src/game/scouts.mjs":"82cc45c0348b759f5590d35c7cff81e39dc9426f8a19dbcf4aec2cd9129c1d13","src/game/season.mjs":"51ada7a7aba88b82a032d860208781019bdae75e08162af8ca78dce57ed0287e","src/game/splits.mjs":"0f6a0fa73441bb99f817a47713ad7cf213e89d3cae1647d19ba2aae7dc361aff","src/game/tactics.mjs":"d62dbb1b1ef082875505542ebd08f33833795d0d3e1cd48f4b408ca53636f92b","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"bd77a8fbdf771c7cf6641d00d5fdd9b6117a6355479bca96a5989a083d86576c","src/game/treble-table.mjs":"801f68e8711f36a151c82d757acdaa0cfc799d16ffdd83545e2978e0a044b4c2","src/game/trophies.mjs":"88339aa09a3dc64b3f104ebd42cf9aded869be480ef1c57fd09388a8cb38a367","src/game/visit-pace.mjs":"319cb4038f875020a50adee630391a75168e14700a08c6fddde206489922262a","src/game/visitors.mjs":"5b0c429b8501958e6ac141ddbb98bd9574eca7819745fb48ced93566933bfe75","src/game/wire-call.mjs":"7a29ef83ed20c7ef6f34a953b05b52dcb3dcc2239eb1ca41a6713372fdc03975","src/main.mjs":"17375242ef6b3ebfd7e93b0f3e8d850f3d2c390cda142aab3c298719d089f013","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"542b582ff4931a82c511f9b42ba33cd3f677f18aaff9b48d77bbc030b602de61","src/render/backroom.mjs":"4736a1aefa5247e4e1afbc53f193385ee57cdc431322976a433982ee3e8358be","src/render/baize.mjs":"3a5d2827f06fb5499a50bf328175ea80351143b9a93723b871185f036da79c20","src/render/board-kit.mjs":"081469efff8bca021acaacc9be1a379ead79ec80d0db320f52a7ea5ca6025c83","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"e01c9cf5b1b7ecf51c09ce85dcb2397244236d73994b0fa7cd28018c215cf0c4","src/render/booth-cast.mjs":"9d19d23b3c914ff9e04b9e1d3ace6d6378cb63e8c3c39854e488c1f5b646f62d","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"decad8857847d71fce98a1a514ef7053c4d431513fd9aa23221294615ab22e1d","src/render/booth-set.mjs":"54fdda44598a20569a603817d3b353ffe6ddbb71a31111941078ebaf53e208a7","src/render/booth.mjs":"3f68f20825a9076f15331aa63b25ddb82c11e8789d4a45f935ff3ef2d9c1e146","src/render/changeover.mjs":"f56fbb82349d8e4aadd0cf0c8a16ae292e75e7b2d47e0b6342d920b5967958a2","src/render/collect.mjs":"750dcbd6f0562e4b81e0cbe56b1fc9abbd936b0ebf98ac278f2671449a17ae54","src/render/dart-rig.mjs":"97c8b4ac5515025314bfcba2a6ff31f78a43ee337ed871d331d36ce2b665d1b3","src/render/decider.mjs":"3b2d23240ba5e593571b7491fcb6760e756478f1e9012219eb9ca83bcfdf1428","src/render/digits.mjs":"1225a4098b30294b2a3e10d53c1507f8bcdc012fdb0eb12a04c12a2fab9dcd20","src/render/drape.mjs":"dcbc39282fed789b691d9a4f746613846fa746d4e6cb6ccf16c4d966626aa334","src/render/entrances.mjs":"d46215944b876361ba997b1e626e0f57e4326c6e799fffed8c8eb46262840406","src/render/face.mjs":"642e8ddfb1b4cb95d9d5eb8490ecb5f56515c1d29855940727068544d1ec62d7","src/render/fit.mjs":"2b0210754b10a25cb26ba2c6bc0e7e4346c474246727304f886cf3374ed0df17","src/render/flight.mjs":"86be0528c415e67ac1d5b76070475739e0b43846d39d0c637df258f8f7f060f1","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"d91d3214135c42024c5976e7f3fa36a935c8bee1c039defe193f756ecfcf04fa","src/render/grip.mjs":"11240554d0070583097f1c59ba621dd3909d0fd7208ed932344854fed778fb4b","src/render/groom.mjs":"3835bb1bf48f604a60f32c116ce7bcdc71829216bde2301c395b1a8b41c786c4","src/render/hand.mjs":"4c70107126f3b8a2b9eceab4e3c845a229d87654f7c0b8dd3e0da5e1a599bd73","src/render/impact.mjs":"ddd27e8675b6b4d0b514fe4c9002604cbca93daf4f5ecb2ad1ba9f36d9f2c93a","src/render/jersey.mjs":"57389ca2354e51d174cf90e5b32ec0aaeff7515edd51d1e13f1d80b16e9efdb4","src/render/keepsakes.mjs":"889ed05284a3b64e564981a387446b1653e908cd1323ed8b1e6e71d5dff5918a","src/render/kit-light.mjs":"8f2d6d7489cdcfa04304db0fae106af5ceb82b620e0319153ba4a5739d019d7f","src/render/kit.mjs":"0b4e07b61e850949ac98bcebd54024e58a51ad07172eb214eb20c9a0636a3893","src/render/landing-lens.mjs":"b4099e5fa808e286c109563b9481a93050af5a66a5973e516cc56ff41bc97805","src/render/lane-flight.mjs":"9206d33fda06b410721902545e33ff13f529c4fe0b1bb2b68224cd16a259dafc","src/render/lie-camera.mjs":"28c3e145ea17992d6ded58d7e3b35b06e036290e60c0b94ece9afa1dda1595a9","src/render/lighting.mjs":"247d871e11bd7c5136bb21a78bc5266388fd61ad2eb31ac2e1c84ff88be70d22","src/render/limbs.mjs":"7bb6de23763707b5baf4ef4432b37cb99e52815154dc69ac7c71850640aa33e3","src/render/marker.mjs":"6f2c2578b79ef51b45a0741ca02f7c06064ba8ad5d0465051c65a826c2a88011","src/render/mini-studio.mjs":"8c8f6563685a36d1424de524fd77d88176118b9b0061906fae513d299c1a6360","src/render/mounts.mjs":"7b1f8fefe6abf70526fbc1d61689892ddf9c1eb133055dc1c4cb782df88f3004","src/render/number-ring.mjs":"d39aa920b36fe4731b404f9313a84e149b719cbbc7110311c81cdbc777ec94b2","src/render/paint.mjs":"5cc10ae3a071e949840ab816808f897554645e72bf87c7d1b8b9447a5d28fca4","src/render/pavilion.mjs":"651fd4d02f92c183492e74eb724b7697ca2461195f518333dc366ec6615c8743","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/players.mjs":"bead0b1976b53c99603676addfb274674b50e029d24c9b8cc2ad053ad58c2578","src/render/posture.mjs":"6da3b92b3a80de29d5c8d9e132dafef50a56150f0b2c2627b3ea738544c410e7","src/render/props.mjs":"b76248f243e0b92094273f52cf2ca0d4e1083ddf911611a498ecbbbab4f0225f","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"3a813563bfc0f2cfb4b4805c55187ec250c2324d6e01be88bfb21d9d5620d0a6","src/render/result-lens.mjs":"f1820eb3317aaa810ad4f4d7a3db1967342d6605d83b743844ed330880cb3682","src/render/riff-hair.mjs":"508ede1e5b5376a655bc8c7a00c284eda4f988303e059a0f5a1cccb5fbd4a6d5","src/render/rival-dart.mjs":"2fe4306775595acd185d0622028aa6277398b11b3fbd614210312ab2f3926986","src/render/runway.mjs":"da1c9ba32ebbcf9e473dcab28466ebf923a1c9556d611122ebe2ebb54662aefa","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"6891409266bd291deffa1a466029893f13ecf5b4faa2647234d8673ee9919290","src/render/souvenirs.mjs":"bfcb61149e1b902b4bb97f7f3ca9e20a6e3992e48c2a051500659a26fc236bfd","src/render/stroke.mjs":"1950549814c6892a280d8f44fae559be22fd9c5ec57d24833ed4565e79b204f7","src/render/suspension.mjs":"cc0bcbea470b07a93ba9260af909e1c6338b5cd2ca4f144debb1f2e764195bc8","src/render/tailor.mjs":"98635b38cfdd1af8100a669aa215178c7a877bcc2cef464b032b2222193c8198","src/render/terrace.mjs":"bb800814569a5fa0fd5facad871258a6427bc17a2cb8cf6489006c71d70f69d5","src/render/textiles.mjs":"868301db5dec7ede7d7237d189e6a273889ed48db78e5d0affc4a76d051f9ec6","src/render/textures.mjs":"1d53ab3bd8d5bfa92d5cff98fa37f3ba68522f50af538bd199941bb07acec0fd","src/render/trousers.mjs":"805dee8cbc0b0410a81d7eef9bba59a8cc2910ab8da1474b36145f0a666f8a37","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"e7b483ed7d2d1a3ad3b73690d287b31aeb33c90824d19070e027d179d27fe535","src/ui/academy.mjs":"3f6053558b642589840f091fe2a6fd22df6a01b94236a2682251d68411e6f223","src/ui/banter.mjs":"c2810c960faaa45577bab8948ae8d5f5198e7ae5b681beadafad7e43f2a896d2","src/ui/bulletin.mjs":"091568a8b0134067f975339bcd2f09c5af6274409df2d67eeee85372ad65dd6c","src/ui/cabinet.mjs":"254d4a053d2513a29cf9dececfaf890714ee1da3893df65e533377f302ced225","src/ui/call-film.mjs":"9124a89b3881f056d02d7bab0ce81d76c17755235941b5b45fb0f2e02aa8d318","src/ui/campaign.mjs":"56d3c6168b02229fd7bba7fe815fdce0d95e69c1b6eae947f5bb4b9155bde8c8","src/ui/cast.mjs":"72efc1b2f12a7bcfcdf682346560448f32e76f8691d0f58c347996a56d775e71","src/ui/chalk-duel.mjs":"fe898475b669bebefd21a692c15a944c06350e85501cea409240299fef560a4a","src/ui/chalker.mjs":"d97e168ded67958ce84015de0b03f84e5fa698c1452d7a3bc6e97e7130c2d55e","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/club.mjs":"66cba7ac635eee366fa9f6a395e904624cd816bffa61d8c1ade5b47a9c5cf200","src/ui/collection.mjs":"259bc3bde89039811543483f438aa13ce0b02a90f4c17db0abcd37571cc9a26b","src/ui/commentary.mjs":"ff5642f035e1b362c7390d171e06ff48345dfb84a9c025ddd10030a6418db32a","src/ui/cover-view.mjs":"609561e5f2a6b7f971af0f5b5663cd8ff8070de6d72a2486b3f69b9ca35e2ff2","src/ui/daily.mjs":"f9f94d0b80ccccde2c7c7a721b6e0141b13060725e147615830376903c9030dc","src/ui/diary.mjs":"43f87a523387ff2b6b344d2c3eabf90afcc944168a37d14a0efe3a81156fc320","src/ui/events.mjs":"7228bfab511e0fdada4fb49e160cedaaa90d4b43f548bdc8431600bb3d5cb1b7","src/ui/festival.mjs":"96f5b49e146f073bfbb510b0510f62e682571a2512311285bdeacea2213696bc","src/ui/film-study.mjs":"3ac5f64e9db7559e81099f3ca7ab53c41873091faaa6101a38c5c4978e3d930f","src/ui/film.mjs":"ebb4229bc5ee95fb6177d4f64145f73f64c4c911293a6da2b4f14ef92d33897a","src/ui/first-visit.mjs":"55a2abf47219c60ef568b94819448e8e9844b5c4c5a9dabd39742984187e51b0","src/ui/footing.mjs":"d82e8e39fbb14f12e5d8c676acdf8f59342b69b39f4af96ee488171be239b81a","src/ui/form-book.mjs":"0b40e17b5e1df33a6a1eb95c49346948fee81864db856fa5b521cc40299dfcd8","src/ui/foyer.mjs":"5149f8a7afb81de816a780a403ed0cc16c6564fcec3cd959739a05d15942765c","src/ui/gamepad.mjs":"38fbe55d5f667a984eceb0e59218e88ae6fcfb07447e433e80fe1e9921a76f73","src/ui/gear.mjs":"111f06b2d0dedae8f33d18e202c1f672b0ce71df1c03d391856ab2d2ab93b789","src/ui/golden44.mjs":"955d4dacf52fd1011b4423c4f6d0d9ebf6816eb22fed7a44b8626dba75dcef1a","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/home-spot.mjs":"04a038011e792eb7b9b91aaadd97d62f7f28df1373e83a0321e25a1cc9de0808","src/ui/input-desk.mjs":"8985f2b9a96d3466d2321ee3a5cc3cf9c201c3a7eac8845b65aba2cd7ab6ed52","src/ui/interval.mjs":"a827b921defd8ee849e528ef68a0c318d457de22d0d562c39522d557cd9acf19","src/ui/lesson-guide.mjs":"72c3a9eb6ea84748aeac82407b3d69411f2faba3953236dc640b9cc4d4eea395","src/ui/lie.mjs":"cdcd9ebd22d7d7d3ed0be2b053517b7de0cf7e0b96a9b3d127966f1efd1cecbe","src/ui/locker.mjs":"923794ad40bfee0e52fd7584aa18e71a92920ff7ebb8538b140e5935947605d1","src/ui/matchroom.mjs":"7b1f71740904c7e23d5f2f2eb24e6e08dcd564f558e4606ac2902e4986b35bba","src/ui/optic.mjs":"371a6811b1cfd9cae12dc734ffe9ab4b201c2ccff63548e66dd5823b879a5cd3","src/ui/pad-nav.mjs":"cee3173a822d2d7eb845f12a58a19d78207dc41a5e532bfc9d01f2e4fe4b3a2d","src/ui/pause.mjs":"9a01788a778e95362e5ab7d565a1b5f482c443834e86ef6e5bd5a04cb9e6bca1","src/ui/perfect.mjs":"d7a11b916c56ac9d4fc96c8defae743e083933ab0a223c67445e0b74bd353e4c","src/ui/play-miss.mjs":"77557b72c588d186dfed91ad4bc5f6e9aefe5d24eaae65ecb15ce7b42be23f69","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/pub-modes.mjs":"56c112ddb963037b6931fdffc39af58dfd8cd82d716c7cbcc0ef43c3443eee1e","src/ui/range.mjs":"cc7eb33bc2f2bfe370ff9e5118c39a04525cbd0fb3ad74371cd706a4875830bc","src/ui/real-oche.mjs":"65f7e6c74733a7ccb27429c88660e15c3257deb4b728612eba02bf5033940ddf","src/ui/rehearsal.mjs":"1d502b077d4c64bd5d81de2b87be57a886903fc9bc9903d0ee722a6d3c2aade7","src/ui/review.mjs":"9bedffc20009615e576a0575339fd95e64c54a3694ace0d39f825f28df89c0d3","src/ui/roster.mjs":"df3d2364c1105998607f7c9e997fed6c940b1a2aa067ce8a6b4409418d179e0a","src/ui/scorecard.mjs":"184bb912c04b796b53d4f8918daac137d7b217c05523b5baf5ee6b52563a3194","src/ui/scorer.mjs":"cd10705fac79bfaa14bc5b933284a69ab4885a80b4cccf9976ff9ef9eabd3e80","src/ui/season.mjs":"fb42d7fdcc26fc8c559ce4f9127d7333dbdd486b21160157fb6218f561130e4e","src/ui/sight.mjs":"8a875eb55760797fa7b08f4bfd1dd86de8213e5810641e38d9642c4bfb043655","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"0f0164c62a26942b6b6deed73f93f2f06ab3f1c9effa787508d9222ad44d6cdc","src/ui/stance.mjs":"62f2827b4db80f9b5111b1b82a44d791ee0e6b868abbd0a9d701684dbee37ecb","src/ui/transfer.mjs":"5d3c03c327696e2c175da68427982b5491753081cf04104b2f784df17a358a66","src/ui/treble-table.mjs":"ccfc73d987b594a8a718e00fb30290917b2d502c02b874d24ffec092cd315515","src/ui/trev-portrait.mjs":"587521273a28925b9f0d926cfc36b5595b969452ec675e5a0ccad2f596d4b73e","src/ui/trophies.mjs":"f10729609049724d3d03fa65bd3318e859b3d8b472e5e5e486461f41823f6ddb","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"9ff5b7cbee0f5f6b940c2f163f4ca42c04f599bfe80cb0ebd2159a00da2ff734","src/ui/visit.mjs":"7b303c23e4fb660b4445992be4aa4828a82d574581af2789777046a20318e418","src/ui/wire-call.mjs":"1036d4ebbe59ebe771a1e8dc74db7c7a509228d8b0d2de2d94f9895305aadc00","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './index.html',
  './oche_light.html',
  `./vendor/three/three.module.min.mjs?${CACHE_TAG}`,
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  `./assets/matchroom.css?${CACHE_TAG}`,
  `./src/game/orders.mjs?${CACHE_TAG}`,
  `./src/ui/matchroom.mjs?${CACHE_TAG}`,
  `./assets/nights.css?${CACHE_TAG}`,
  `./assets/matchroom/booth/pair.webp?${CACHE_TAG}`,
  `./assets/matchroom/booth/gallery.webp?${CACHE_TAG}`,
  `./assets/commentary.css?${CACHE_TAG}`,
  ...['ui/commentary','audio/broadcast','render/booth','render/booth-cast','render/booth-action','render/booth-fits','render/booth-groom','render/booth-set','game/calls','game/commentary','game/programme','game/draws','game/race','game/campaign','ui/campaign','ui/diary','ui/bulletin','game/throw-cycle','game/gestures','game/routine','game/footwork','ui/footing','render/board-kit','game/film','game/perfect','game/same-double','ui/film','ui/perfect','ui/call-film','ui/speaker','ui/visit','ui/film-study','game/circuit','game/visitors','game/tactics','game/scouts','ui/roster','ui/events','game/lingo','ui/banter','game/trophies','ui/trophies','game/season','game/scorecard','ui/scorecard','ui/season','game/festival','ui/festival'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./assets/cabinet.css?${CACHE_TAG}`,
  `./assets/season.css?${CACHE_TAG}`,
  `./src/game/field.mjs?${CACHE_TAG}`,
  `./assets/calendar.css?${CACHE_TAG}`,
  `./assets/players.css?${CACHE_TAG}`,
  `./src/ui/portraits.mjs?${CACHE_TAG}`,
  `./assets/scouting.css?${CACHE_TAG}`,
  `./src/game/rivalry.mjs?${CACHE_TAG}`,
  `./assets/walk.css?${CACHE_TAG}`,
  `./assets/range.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/ui/group.mjs?${CACHE_TAG}`,
  ...['boards','palace','masters','blackpool','copper','coast','europe','tokyo','vegas','case','gallery','grandstand','ballroom','skytower','social','marquee','pavilion','entrance','podium','trophy','medals','honours','tour'].map(k=>`./assets/matchroom/${k}.webp`),
  `./assets/players/lineup-01.webp?${CACHE_TAG}`,
  `./assets/players/lineup-02.webp?${CACHE_TAG}`,
  `./assets/players/lineup-03.webp?${CACHE_TAG}`,
  `./assets/players/lineup-04.webp?${CACHE_TAG}`,
  `./assets/players/lineup-05.webp?${CACHE_TAG}`,
  `./assets/players/lineup-06.webp?${CACHE_TAG}`,
  `./assets/players/lineup-07.webp?${CACHE_TAG}`,
  `./assets/players/lineup-08.webp?${CACHE_TAG}`,
  `./assets/players/lineup-09.webp?${CACHE_TAG}`,
  `./assets/players/lineup-10.webp?${CACHE_TAG}`,
  `./assets/players/lineup-11.webp?${CACHE_TAG}`,
  `./assets/players/dot.webp?${CACHE_TAG}`,
  './assets/matchroom/club.webp',
  './assets/matchroom/showtime.webp',
  `./assets/tour.css?${CACHE_TAG}`,
  `./src/game/delivery.mjs?${CACHE_TAG}`,
  `./src/game/route-guide.mjs?${CACHE_TAG}`,
  `./src/game/form-book.mjs?${CACHE_TAG}`,
  `./src/ui/form-book.mjs?${CACHE_TAG}`,
  `./assets/analysis.css?${CACHE_TAG}`,
  `./src/render/riff-hair.mjs?${CACHE_TAG}`,
  `./src/game/lie.mjs?${CACHE_TAG}`,
  `./src/game/markers.mjs?${CACHE_TAG}`,
  `./src/render/lie-camera.mjs?${CACHE_TAG}`,
  `./src/ui/lie.mjs?${CACHE_TAG}`,
  `./assets/lie.css?${CACHE_TAG}`,
  `./src/game/visit-pace.mjs?${CACHE_TAG}`,
  `./src/game/entry.mjs?${CACHE_TAG}`,
  `./assets/pad.css?${CACHE_TAG}`,
  `./src/game/pad-input.mjs?${CACHE_TAG}`,
  `./src/ui/gamepad.mjs?${CACHE_TAG}`,
  `./src/ui/pad-nav.mjs?${CACHE_TAG}`,
  `./src/ui/input-desk.mjs?${CACHE_TAG}`,
  `./src/ui/view-tip.mjs?${CACHE_TAG}`,
  `./assets/home-spot.css?${CACHE_TAG}`,
  `./src/ui/home-spot.mjs?${CACHE_TAG}`,
  `./assets/first-visit.css?${CACHE_TAG}`,
  `./src/game/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/stance.mjs?${CACHE_TAG}`,
  `./assets/stance.css?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./src/ui/visit-lens.mjs?${CACHE_TAG}`,
  `./src/render/mini-studio.mjs?${CACHE_TAG}`,
  `./src/game/rival-kit.mjs?${CACHE_TAG}`,
  `./src/render/rival-dart.mjs?${CACHE_TAG}`,
  `./src/game/route-book.mjs?${CACHE_TAG}`,
  `./src/game/practice-book.mjs?${CACHE_TAG}`,
  `./src/ui/treble-table.mjs?${CACHE_TAG}`,
  `./src/game/treble-table.mjs?${CACHE_TAG}`,
  `./assets/treble-table.css?${CACHE_TAG}`,
  `./src/ui/cover-view.mjs?${CACHE_TAG}`,
  ...['wire-call','play-miss','chalk-duel'].flatMap(id=>[
    `./src/game/${id}.mjs?${CACHE_TAG}`,
    `./src/ui/${id}.mjs?${CACHE_TAG}`,
    `./assets/${id}.css?${CACHE_TAG}`
  ]),
  `./assets/twenty.css?${CACHE_TAG}`,
  `./src/ui/twenty.mjs?${CACHE_TAG}`,
  `./src/game/placement.mjs?${CACHE_TAG}`,
  `./src/game/splits.mjs?${CACHE_TAG}`,
  `./src/game/review.mjs?${CACHE_TAG}`,
  `./src/ui/review.mjs?${CACHE_TAG}`,
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./src/render/result-lens.mjs?${CACHE_TAG}`,
  `./src/render/landing-lens.mjs?${CACHE_TAG}`,
  `./src/ui/optic.mjs?${CACHE_TAG}`,
  `./src/ui/cabinet.mjs?${CACHE_TAG}`,
  `./src/game/exhibition.mjs?${CACHE_TAG}`,
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap','sid','riff'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
  `./assets/matchroom/sunday.webp?${CACHE_TAG}`,
  `./assets/matchroom/league.webp?${CACHE_TAG}`,
  './assets/matchroom/arena.webp',
  `./assets/matchroom/arena.webp?${CACHE_TAG}`,
  `./assets/club.css?${CACHE_TAG}`,
  `./src/ui/academy-entry.mjs?${CACHE_TAG}`,
  `./src/ui/club.mjs?${CACHE_TAG}`,
  `./src/ui/scorer.mjs?${CACHE_TAG}`,
  `./src/ui/foyer.mjs?${CACHE_TAG}`,
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  `./assets/matchroom/snug.webp?${CACHE_TAG}`,
  ...['anton','barlow-condensed','manrope','caveat','fraunces','jetbrains-mono'].map(font => `./assets/matchroom/${font}.woff2`),
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  `./assets/matchroom/walnut.webp?${CACHE_TAG}`,
  './assets/voice-digests.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/ui/interval.mjs?${CACHE_TAG}`,
  `./src/game/interval.mjs?${CACHE_TAG}`,
  `./src/game/locker.mjs?${CACHE_TAG}`,
  `./src/ui/locker.mjs?${CACHE_TAG}`,
  `./src/ui/venues.mjs?${CACHE_TAG}`,
  `./assets/locker.css?${CACHE_TAG}`,
  `./assets/navigation.css?${CACHE_TAG}`,
  `./assets/case.css?${CACHE_TAG}`,
  `./assets/finish.css?${CACHE_TAG}`,
  `./assets/broadcast.css?${CACHE_TAG}`,
  `./assets/foyer.css?${CACHE_TAG}`,
  `./assets/match.css?${CACHE_TAG}`,
  `./assets/scorer.css?${CACHE_TAG}`,
  `./assets/pocket.css?${CACHE_TAG}`,
  `./assets/oche-view.css?${CACHE_TAG}`,
  `./src/ui/pause.mjs?${CACHE_TAG}`,
  `./src/ui/collection.mjs?${CACHE_TAG}`,
  `./src/render/showcase.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/room.mjs?${CACHE_TAG}`,
  `./assets/music/ambience/crowd.mp3?${CACHE_TAG}`,
  `./assets/matchroom/terrace.mp3?${CACHE_TAG}`,
  `./src/game/grouping.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/number-ring.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/quality.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./src/render/impact.mjs?${CACHE_TAG}`,
  ...['trev','kev','bev'].flatMap(who => ['hype','neutral','proud','tease'].map(face => `./assets/cast/${who}_${face}.webp?${CACHE_TAG}`)),
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
  `./assets/music/a1_east_end_rhodes.mp3?${CACHE_TAG}`,
  `./assets/music/a2_velvet_b3_soul.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_ally_pally.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_boozer.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_league.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_sunday.mp3?${CACHE_TAG}`,
  `./assets/music/b1_sunday_acoustic.mp3?${CACHE_TAG}`,
  `./assets/music/b2_mile_end_twotone.mp3?${CACHE_TAG}`,
  `./assets/music/c1_velvet_80s_juke.mp3?${CACHE_TAG}`,
  `./assets/music/c2_ally_pally_walkon.mp3?${CACHE_TAG}`,
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report) {
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
