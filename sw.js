// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v121';
const CACHE_TAG = 'v=121';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"7a7c32304edc4bbe25f27df15227cf856051708af666d2ec0b7236624fb99403","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"b094c7f16723e92e4f4288079d05008425c038e9e0fd6e1a7c28d47e7da99b11","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"1e7e3caeeac6b3ced5bcf7c1bf364b7e70d2c208b17c6835759bb373f2a0379a","assets/club.css":"d72caeaac4035010a24b6d8b3e8533af7cd739cbbfec2345d3813103a61a87e2","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"be2540e1e498a570f1a5d0d383f78feb84f03ff450ddfa1534ad25a4e8adeaf7","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"04b571e485c277a49564fbcb88344527a984fad9ea0d02d5b72348261f91f7a5","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"acb0f235ec09dfc2dd359e06a3d51be2059797342e0a4cd684561315cfba51fa","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/rory.webp":"39c6e9b11df4aaf7c90384b32dfc139135446ef868d9e7a148092e640fc68805","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/finish.css":"dfa59c5c7aa6fbab4297449aa0e9ed442be71d07550d6c1e0e4ab0d51e8ec112","assets/first-visit.css":"e889b771d0ac34fcb5cd3ededbba6170bc34ff698c9dcf55a6cd466b1e87739d","assets/foyer.css":"21d6e92a0da4dc0c82a0e489982944e208d6ba3ae9602a0e436ed6cae5f86319","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/locker.css":"117ae9b5957957ada20f6a9fc185cc3135ef07797f44abfff9372cbae4949ede","assets/match.css":"555627f2cbb1e646b954ec8a00fb2bd7f4c8118b2cba7b29759fe61a39ba6441","assets/matchroom.css":"307cfe9e9cd5d53215f0324bce49a6ef1578f14139c533f85022a0a3a7b52b06","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"d7c2fa957b441c0466392fa4fab772278c7b13dff711c49213f29ef71e768c6c","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"daac8a8bc2340408b8ab1410dd1b27fbcbc221b9c7508bd3e828b95b2231edc3","assets/pad.css":"86b2202681d673a1e8cfb430378605e17c06dd8eeebf6cf9bf2a213756eee699","assets/play-miss.css":"426f0318d7db5b09c0c17992fb5def0a19dfd9e8363a0f53c6cb8a1b17455e38","assets/players.css":"efb10522d72a2a6681424512e27ff997135d86bcbdcc1d59685713f07373018e","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"e193fb5a3526b6ba5d82b40506c43529494006e9831cc33f2abc950804bd1a32","assets/range.css":"0a3666162a3d08ca4fb62b395c695972c632793a2582ec38a656629b5d339ab5","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"273a4831ca3a259d83464a1f4bc9f2ed6fce66e5aabd3c7d9e3900d41b8e8c38","assets/scorer.css":"0d68f2079584dd1adf3f448c360919614111c2011eb20d46c947463a3974e409","assets/scouting.css":"f2cb341cad63b94d5bc9cfcfcd87e0faeba2162ad49c094bfe858d3f55d997d1","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"3e429cb4bb26c2125f9afbdac24321524ec29c65b5d558d077def08e82cd8307","assets/treble-table.css":"da31d7cb10ea72892f0b4200b9087d3e2b2e9de55b9701cf89575b4641049bce","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"1efceecebcfce7ab86d8dd70746b9fb35bab0c3fad8c25230dc5963657db7548","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"f075a4d6287ef2a8a34610c0752c2a048d2241d72278d99135cf5ec7bf61c4ae","src/audio/mix.mjs":"f81067f43b28e8559fc0b034e0976432219298fdb5748ba5c05322ad4ba582e8","src/audio/room.mjs":"6ca009aa5ac4b8769ca66980a47396ae4969717802e0495318d25213480c2597","src/audio/voices.mjs":"a8aba3d4067c1a9d79a33420010c8c1ca40b99749bb8c5befd0119afe7a8b41f","src/bots.mjs":"535e17e4570daabc7529d54a87e952c37589ac65f01bc85f27350ef9e0c10386","src/engine.mjs":"f76894a19eebc8278dc09dea08e58f96af4073045266508596100689eec3d117","src/game/academy.mjs":"3f0c534e29c703ad400c50e159d36423d59fbcd8e3ae634c8e2e4957613a01a2","src/game/actions.mjs":"63e7d59194dee8e247227e2024fe07ef115652a648198f16693280ca7f60fe30","src/game/calls.mjs":"6927f48e09f36a7ee9a5a97afd71d53776b4669d555a77dc1e2a39d4261fc1e9","src/game/campaign.mjs":"0f71457c3f8730ee7e1361d74cc2bf469db07d3298b2e9677b782406b72e613d","src/game/chalk-duel.mjs":"214067bc20c030f99c2f6d7a1a371382e3502d8f14afd29ddda1a30c5c485818","src/game/circuit.mjs":"43fbabd229c4a3b90e2e4bc57fb151e9e6f1b696ad1e99971b24bd9e0e58a28a","src/game/commentary.mjs":"d21ed83cb0f67e9193804dea6fe7aac72d3538e4c63f631991d23ca59c5ad98c","src/game/config.mjs":"9d634286cae2a7c424eeca49447aa5bd321ea4041bf1c221fd6438783a566ae7","src/game/delivery.mjs":"7218c0f80ad2447504f9fbee6f888d7e4ed091b4c0f492cef7782318dfb954db","src/game/draws.mjs":"ca68a4fe6b7a6e0ffb369ccbbec6a75b30d3d21439fce29bc706190998623cd4","src/game/exhibition.mjs":"1adf4fa2d013e447fa9122b85da027fa3383fdbac062aca5ca4eb872ba17d179","src/game/festival.mjs":"0e830340b16b000256b9cb412632a5f90d472df2a10e7445397b634e6d4fb8f2","src/game/field.mjs":"7f835081cb6425e6d86f6c6a2c644dd63c2daa10ac98347f5415f94b5e7bc78d","src/game/film.mjs":"2cb8c7baa880369c5d4c7186f852d5a13fb9cae7de76ee6b1a0a21600cdbe12a","src/game/first-visit.mjs":"85fa62f8e3149c2e886c356f180188fa233067f20022f6c12f4fe0f10163fe03","src/game/footwork.mjs":"7a6308ef981a8629cc21fbea7a148888226eb01fb0dd6b093c4e6989a6b2b7d1","src/game/form-book.mjs":"5608550e22df34eb3ed1cb51fb7f6df8e9acb55f1e8e837000a203e373fc27ea","src/game/gestures.mjs":"e389d2ed6b43a3ad1e65c84a7805acb2937c21cba98f3565fba6f13e83822fea","src/game/grouping.mjs":"d15bc01cb6c3098c0c48767301a9ba052726a18e1f00cea74980de564c51e737","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"a2a235267b34a20844ce39aa94f9cd2b2ce20291a89f29b28669659f83b3585a","src/game/lessons.mjs":"29e4eb00a046cca8d0b0aa08379c55c9167cf2fec8cf549366351ce1f409f925","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"57bb3be645d8e9086b181e09e320cd6928ceb5bc99700c5e9092472a952c0713","src/game/mastery.mjs":"2b9c4a6ec18d706b5bf091bef9fb04bee1deee35f98c55215a60634fc31cdd82","src/game/orders.mjs":"4f3709d95b805cf95d3c68d6aae0171d7f43baaa07e282fca999a7b9c86db29d","src/game/pad-input.mjs":"830e61b98dce8dd6752bd61c97600255e1cba0374ae6a1a2fcfd3aa09f9f851e","src/game/perfect.mjs":"edc30d35437b2b462ab8d739dabfdb5c2ec8f999fabf2b5b973007ee226d41c0","src/game/physical.mjs":"9837c6e117866e53b8dece9e04c7d5ca8d635e887dfda8d7f166302e887c2ba7","src/game/placement.mjs":"d134dec6dc174a105d25dcfab5cac2851f9a7ab0d50667ea13eb46cab043d72f","src/game/play-miss.mjs":"f3f714eaf92a04bdb02a39a0bf9e847002e3db2234951f551496bbce239a3bc7","src/game/practice-book.mjs":"3db99779d303944b8b9e0189b67d8fcbe7158d1a97eccfefd1984239988e107f","src/game/programme.mjs":"5c3a9e9f61ea6914bf49b41ab0adb8877f23d20d933795d6726a884dbfd9419d","src/game/race.mjs":"13c3e19e5cfdf82d7314a507d93baa06e30206fe333cd39796b035494a2df136","src/game/range.mjs":"0dfb76690b822dd12400b7775557e2698d99464f8b4491ad3fe30c47cb81c174","src/game/review.mjs":"5a9cd22dec3fb95aaad7ddb77ba8aeb30dffd28f3401700e0a6827f231995e2d","src/game/rival-kit.mjs":"6b9a9aad72f384ee601395949a91ba3c10524217d3a17c74b0e0d9ddd24b4ce1","src/game/rivalry.mjs":"fb853e66ac33a44b253f77bbd00ada0699fe547720d8b4880177d386e880bca9","src/game/route-book.mjs":"28353fb9f4d7400d549c2d5a2c7e9834d6f82cc8f55937ae2c628f3a5b9a606a","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"56594241694084782ccd0be3180e481e575b7d2cc9c30c17f3daec68d1e1143d","src/game/same-double.mjs":"5bdeb133d535109f007ee9d1e8ceda4f0e1e3bc1b5fc2ba9750a60202f77cf4e","src/game/scorecard.mjs":"37e26cf5a95d66c692581fa307e7b843d78c01c3eaaefdc42cedc50fc2f1a9ce","src/game/scouts.mjs":"c945b320e2ff452f430c2b8f3124b14103cda6713a5a6dc5f3422aaecc4e6254","src/game/season.mjs":"206ebc808ca92aa21322212c27f9c533f0c0e4debde0a80ecd5e3de419d61a53","src/game/splits.mjs":"883bb477e504c9b347561b072c9c07dea13010c81c7826ee40d3c806303f1e5d","src/game/tactics.mjs":"eb645c3f52d92711d00dfa763627a2abec447c0653c487a5d91d88d03a114772","src/game/throw-cycle.mjs":"fbaac5f05840396f13a0bed45f908e18be16e1d06c32bc925e2bccb9bf7e8141","src/game/transfer.mjs":"706c02e620beeb0067cd25b15ba562e1e3c5959831a957d75d53d8b01663c6ed","src/game/treble-table.mjs":"12e4b2860ca26b20ffff9d55f8b8d633d8bfbe3c3720e925c998bb9960464b31","src/game/trophies.mjs":"cdae982e218779eaee603fc2d786079b782fab81eb6d97f2b9333de11d5e250f","src/game/visitors.mjs":"43ac2829d730486226176311c89787e3ec93ab45b123241c542b21d8c1ba9d97","src/game/wire-call.mjs":"82f02ab29a02b63b88fd413884b959c04cec9dbf53492f17f7df712750af2526","src/main.mjs":"056abd3e4bb49b884a231fb52b263a79a6b4cc0351a98748ddccb5902c6ce01e","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"ffe12557ef1ba2ad430a7a8e916c138903dc4c3f13e030c18d128798c30c1f08","src/render/backroom.mjs":"3a98e3b3820e7e91f49e6dccfe1dfaa1954b547a8bd72dcf2eb657a41da6031d","src/render/baize.mjs":"7923715b39fb15206b04f58eb9c4193a7cd4d9b696ac983f21072add31328597","src/render/board-kit.mjs":"29750cc9376600cc8a5f5f5dda1a50ed66c70917aa5f7bd9f949242be7042427","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"2acd7d693ae9c847630f4b0f7188cd207ea6f820a03fe98d4695b30b0fb55112","src/render/booth-cast.mjs":"9d923e8f28d8083da862291ee6a63e37bcf74817df7cc0b25d90e917dc477c99","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"16247d0444b18e3963b04a76898fd47ed8d724d02a88aa30dd8ec5c84dc9a459","src/render/booth-set.mjs":"75716215608f1af9b4619613093638644c8ecd748298c58e68ad96bc9d93760b","src/render/booth.mjs":"e42957677767760c968df2d72e784f6a2a3365cf6bdcdf6f9cf2aaca5fbc2caf","src/render/changeover.mjs":"580c022be4085868fd7b5e8d7dac615c7097bdc01c29a030377659957134f190","src/render/collect.mjs":"555ecde52c3ee48f28d7466ce1778df8fe0f2a7c4407887753e5d98f49c1d755","src/render/dart-rig.mjs":"6cbded52bb1ebefd4d2cec1eff7ff8199b1b3d0e6e9d18c9c2620f44f7790ef6","src/render/decider.mjs":"7ae735d60b6a77ac45f3ba879dfba1014780f1854e207491df218ff4cedce92d","src/render/digits.mjs":"d4ddb8a582ea81d3a58cbadea899afd64afbff8afdb9d46b6acd43c6181b5978","src/render/drape.mjs":"f992ad69f5eae28049a2ad970a775ac79659ef3fbd0b51639cc6388540a536ea","src/render/entrances.mjs":"227786ca20c1f3d9b2fdddc50a8e61cecee1df7cb3bf381ecca210fa5e284056","src/render/face.mjs":"5bcb620b2cd065dd1ab7733adb3d3a3591135c145bfe9da2ca5c6925b86966b0","src/render/fit.mjs":"32a226fa8a5145f0187d7ea43053442c21ca072363ba5ee0b3619e969c73a01b","src/render/flight.mjs":"cb6c9e6f2da47078a411c1d0f5477c94ddf8e54b1feba82d408be2ce088d09a4","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"fff52bef803840bc05d67683d1d598acbe2e0d1e642e0284898fce65494f0496","src/render/grip.mjs":"e0bbe55f9d58ecd09dc5bb4da871d0dab0b3e4008edb65149f766575fee38360","src/render/groom.mjs":"2646aea8d40496ccbae2a2a3a778502a159157855d147898f0c733b07fa2bd54","src/render/hand.mjs":"1736d34b0fc3cd8c9401e6104ade323ca8c509fc738c45726c06e6c46245696f","src/render/impact.mjs":"f5dfcb94ba6658e297e17f914ffe950ee9ca0916ff71dffddad5f234a5420007","src/render/jersey.mjs":"cc4563cdd8ea751b46d90b0f926afdcb3703202008329dd2e1d354e381156355","src/render/keepsakes.mjs":"9cd2892901c61dcee4db6c445ca6cd52355391d1ef97d6486da0c4e5c842373d","src/render/kit-light.mjs":"26f2ee803a5506837ffdd75612554756a67493efe97385a3c530eeac5d3c5999","src/render/kit.mjs":"e40211e3f20a251113312d18d103143cd0bb169db9bac8cae3c9aaad388ae28b","src/render/landing-lens.mjs":"63352508464f71492323dd647c65e89b92b218f3c12658c0a8aee3e628f4e10e","src/render/lane-flight.mjs":"6312e96778387064cea4f664df9a9b730cb38d6d8187a3a528d97d7e4456fbd0","src/render/lighting.mjs":"c03fce742a8052082d369400979f2ff7fbe715b7a1b8e77441c99ebf1a84fcc1","src/render/limbs.mjs":"f5b74411e01b5833959657a7f5bb0e35f2a2914cd2703f8ad9e38a3aa6c883e2","src/render/marker.mjs":"c1b9a32232b99f2585d3d40b2a8612a64ce4da7256540412173f37f75d0676e1","src/render/mini-studio.mjs":"d3c8c2cc8708c4da7de37eb3b1a2b4faa56d8ec0027a83beefc6d63c1a005577","src/render/mounts.mjs":"d577286db4a8767098d2922be77d555728235d33ef2b10a22f63c494206378a0","src/render/number-ring.mjs":"600008e21ac5f544fb2ce39740ae1073e697828c82282dc6c449f009a28d6ae7","src/render/paint.mjs":"4ad9e7da3fa9950b5af193252f870dd2e6486ea240eb0dc80935dd331e206337","src/render/pavilion.mjs":"4006cbf782758dc870eee9687d2fca0f3c5629e21f6b8e804153dac374f5985a","src/render/persona.mjs":"d89a5dac773da003e6a515c50d0c175059e29a47d96f06818381f4d9571ca197","src/render/players.mjs":"e881865224a5765bd3bcdcdf1458df191492a61b651eff70267b38eb7171d896","src/render/posture.mjs":"658572bda9a4905ba0f4c9788ec86adeaa0f1b5d0f2846520030918734a2ed31","src/render/props.mjs":"66b3f0761aee54f7576ff04748749e9b80dde9f9c7aec716dbc11c6e231ba5f1","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"9495fba29dda6b4228fb1ddaf3ac693a2edfffd5fd604fb79a7757a21bc8027b","src/render/result-lens.mjs":"9445cd762b7fd2f4a1a8c7600b9bb938676dc68046384352f50a911f93827635","src/render/rival-dart.mjs":"991b9f4e1f7b2069524f35e558b7506334328e93dbe54807aafb580f66bb5c6a","src/render/runway.mjs":"bbf6fc6c617381b19b556a8bfb9eb63b36c900144dfe7fe8fdbcab67bd9e9823","src/render/scans.mjs":"77ab57fb990440fb06d43bb4093187f8d51af9379845047b00e32a82a6c6e4e0","src/render/showcase.mjs":"ec89e2cea6458be67a33a5bd54aa3776d5cc5bc0e79f2ba12531526758bf6256","src/render/souvenirs.mjs":"57b247a9a1d52e0de58eb5f8b65305d381a705c08eddb8a27c8cdbbea9e57d5e","src/render/stroke.mjs":"ab9a080daa9ce6090befdb470a05295fe283cbd807326dff2d5fb307bc9ecf4f","src/render/suspension.mjs":"cea334bcd831d6b14bb4191567fee13aa70b1c2579f9fb57b86ffbba9b5b3a08","src/render/tailor.mjs":"407375a0d17df961311743031dde205afd9513836f8f08b9def6bc60ada642be","src/render/terrace.mjs":"0696f79b3470ff18f129f35d4f2255a7ce51e3f8a7770d678f968a8e83c000f8","src/render/textiles.mjs":"743da841fb90889c25834d148e5d5b2f6b11c0a7bbb9a1f3520b07f7656ccf25","src/render/textures.mjs":"139bfacf527922e116ece44d5005383f5ef07f6c09ca6a96867fce63e26cddb6","src/render/trousers.mjs":"a717a4b5260a812b492f26d0ca6a137ca0d2810a8d9ac413c452a3d22aa277c8","src/render/walk-on.mjs":"c3c11564e50110e750d7807e1eba3f68b56a0d34c1989c65802937004aaae79f","src/ui/academy-entry.mjs":"0ded78043b3f3c0a7c41b5b6d86b3ccd056e766292b8da32ca387f3111b17153","src/ui/academy.mjs":"52e125696f43be84da1c4c83da3cff32f1eb70ad807e77aa1c8eeedcf2a336df","src/ui/banter.mjs":"8777edf09f338fce1abc842fede635b7837437da5b9d825576153234fdd19425","src/ui/bulletin.mjs":"b024db1fe208598a060d2937a9d5f9dc34a45aca6b890f06bff039592f3d49f9","src/ui/cabinet.mjs":"254d4a053d2513a29cf9dececfaf890714ee1da3893df65e533377f302ced225","src/ui/call-film.mjs":"fa420f11af06d3002c8c29d7ef03691b3ec1185960951c68569f90b1869dc81f","src/ui/campaign.mjs":"809e8d05d4d559309cbb452491bbf321619ff6780be116543f45a388bd81eebc","src/ui/cast.mjs":"01069147f5ec86556c5b037428308b7e7e88f8a7e9d56f757a48d335c08b3a17","src/ui/chalk-duel.mjs":"6744d1384b53e4a04984b37959f811ef384909a8e83ca2046762052d99c20d04","src/ui/chalker.mjs":"ca6ad457dac88cbe26f2ad007d4a41a4e9ab1584d63e16e9924880a814c5e563","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/club.mjs":"42049f5f34850cdca5c1ee63d5ae79bcadf8c7af338ed577c05a202a70a72762","src/ui/collection.mjs":"410aabbec8cea252da20a3f04d43f8e3a72912a0920f68cdab1b4bffb5aa539c","src/ui/commentary.mjs":"c032fc5c776873c866a69605d83b539d1aaf90ae354c129dad09836eac60b15f","src/ui/cover-view.mjs":"cdb6b328455907e2d858794f9568e1b62642f32e83d01379dbedca19d55466dc","src/ui/daily.mjs":"4ca8ce2f1d892f58e8bf945916c1bca70f32cf1f13cad121312db99afb12651a","src/ui/diary.mjs":"d0880f28d8cd0c18b674620fc0e38edcbf0f8c33c1234d2a34d68e7d75c8c267","src/ui/events.mjs":"7995473d3fc1d955813dc7e1a25c6643dfa33ae1931809a3090640fdb20f75da","src/ui/festival.mjs":"d7b585c767e4936b9924037697cec33c7ce273e82c60490788d8ddab0bf876ae","src/ui/film-study.mjs":"02e2a6cd0eb224e1199abfb1286e36787758364e32cab77b0d09ce91b0599c55","src/ui/film.mjs":"ccfc19fd5fadb82233cceac1941ea096c7afea83d4b907a1150cbd78c7f52512","src/ui/first-visit.mjs":"5d7a8130f6da21b7a4ee503906558375569896361a60273703627989e25c9030","src/ui/footing.mjs":"998db898e958bc286965ab871b8b5c6bdfd1bc30cd663d856356e3191fda3785","src/ui/form-book.mjs":"94536a313ae5abd31028a45d06627ec594f28846f89d7334849bbbdd82ad6cae","src/ui/foyer.mjs":"1b9ece71d294994dbe8b126e34a10d19c94a29695acf419e8980e6524a39d2e3","src/ui/gamepad.mjs":"5895424e7b9779ab227fb7a4133f87d63b16dac82c8799b656d8292eb88774ff","src/ui/gear.mjs":"aa68eb1c51a13887a374e5c1a51e8a6cd9f322a9a70b972f275928a75a4b98ad","src/ui/golden44.mjs":"9fe110daf925c6e77bc962f047b0286522ce0e439fb7110036b3ebe8eba8986d","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/home-spot.mjs":"4bf84478b98e7cdca6ca3d9681aa0f08f2602e7741a00ceaadaf0f9c6a061c25","src/ui/input-desk.mjs":"160e6c7ac332ff4cf46078b45f4775e6f051c9b9c5f0d16d33875cfe73c6a5fe","src/ui/interval.mjs":"ed62a87081fd00b5868880cc0a58254a5ccf062577a735e7ae57fa3c4e9413c5","src/ui/lesson-guide.mjs":"270f5291de0b734f96ccc3404c14c607896378a096e96b1677f97bc25436697b","src/ui/locker.mjs":"99f04252c573172c44bef5ceb6b536c8909902a9f3c03d45a98fe1ed67dfcce4","src/ui/matchroom.mjs":"80b109c3ce7292b6d2965b538adf3a850e1e71609d3e314e2541788482bb6ab6","src/ui/optic.mjs":"9b5808b75d57259121a4b32172aa940b50b5b0c75d287ae66c1c113eb8137759","src/ui/pad-nav.mjs":"cee3173a822d2d7eb845f12a58a19d78207dc41a5e532bfc9d01f2e4fe4b3a2d","src/ui/pause.mjs":"61d3bb184d29efa2c8c2a60930375ad5eb65c5a9d615152194d4b042118ece7c","src/ui/perfect.mjs":"cdc52a36aaaae94d3ac45e6ca01f3700e45f2dfc042f63656100595415e29479","src/ui/play-miss.mjs":"ec45d164b4c2943d84a0111c700b060c6b5923c59379ef3f223c58b296045adf","src/ui/portraits.mjs":"f25d3cd14a7604915e454a727c773ab18fa093c20711f413fd7d95601f615436","src/ui/pub-modes.mjs":"e4eb49facebec06f29271d8960c72e044dd0895cd847fce173f6a08ae702d502","src/ui/range.mjs":"5ea6d601b0b1ca0fdb7e26a6ecba71a3310714da7497401c6fc8c46c2894995b","src/ui/real-oche.mjs":"317f0c56f7120c976dcc8a5a1fe6157128a9167d8d5fb61517b33a020b590207","src/ui/rehearsal.mjs":"216fcf09a8076eecb471a95dd117c6ce685211f0e6f3b02909c35c8be2415622","src/ui/review.mjs":"ad5a8b39788fdf4e469f9a0b17c3914a895de5de3fa83b13a515bfded1969f13","src/ui/roster.mjs":"c34d9bbce72d30b5720f3d3279d7437752d088a3b8c6237b248848ec0e4164d8","src/ui/scorecard.mjs":"4ccb9f381d49420ab23c9749f0f2a6706f05859edc0ee2a87c2f4875caad2d1e","src/ui/scorer.mjs":"413385010897002fb60c621747a7b010d8a9155ec18f20afadf0650baa144af3","src/ui/season.mjs":"f7079fcff34e44760803ab0bec3d5e66f0bc424e3b38377e4d03de2957129b61","src/ui/sight.mjs":"8a875eb55760797fa7b08f4bfd1dd86de8213e5810641e38d9642c4bfb043655","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"9347ebe155f66849826a78028eb163b486d3c37a9af55bee9323616f43fb454e","src/ui/stance.mjs":"04a1eadcae3b994ac0d7e39a9b9e5d334ea94ea1fea9f65f3e493ee2076b88ee","src/ui/transfer.mjs":"c2d8b0aea2a833d9a6f78ccf5ace0d5dcc2387cd107d90084be3abd249dfe656","src/ui/treble-table.mjs":"32da195c0032aa57d3a1ca6d78c1f73161157425819a187636c18bf758fcada1","src/ui/trev-portrait.mjs":"d72fa27554088ddb6d053dd316c654f9bd949e298eb3cbe61aa0cf3ec573c58d","src/ui/trophies.mjs":"0d29a2dc1622dba9d7f88a8bcc01c1b921022c7503710606d517c3291e9af920","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"1c440f70d8e408f3c179f378ab7fefd9df4f8d52f571b26bf1cc7f49b383754f","src/ui/visit.mjs":"207e1c1da70f3d27031233bfb011913521399f3c7455c9dfd0d8a08af7b3960c","src/ui/wire-call.mjs":"85384e23999910b606ccf376f3e85d45389c552aa52b84a81f87be4781a03761","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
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
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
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
