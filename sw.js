// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v122';
const CACHE_TAG = 'v=122';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"7a7c32304edc4bbe25f27df15227cf856051708af666d2ec0b7236624fb99403","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"b094c7f16723e92e4f4288079d05008425c038e9e0fd6e1a7c28d47e7da99b11","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"1e7e3caeeac6b3ced5bcf7c1bf364b7e70d2c208b17c6835759bb373f2a0379a","assets/club.css":"d72caeaac4035010a24b6d8b3e8533af7cd739cbbfec2345d3813103a61a87e2","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"be2540e1e498a570f1a5d0d383f78feb84f03ff450ddfa1534ad25a4e8adeaf7","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"04b571e485c277a49564fbcb88344527a984fad9ea0d02d5b72348261f91f7a5","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"acb0f235ec09dfc2dd359e06a3d51be2059797342e0a4cd684561315cfba51fa","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"39c6e9b11df4aaf7c90384b32dfc139135446ef868d9e7a148092e640fc68805","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/finish.css":"dfa59c5c7aa6fbab4297449aa0e9ed442be71d07550d6c1e0e4ab0d51e8ec112","assets/first-visit.css":"e889b771d0ac34fcb5cd3ededbba6170bc34ff698c9dcf55a6cd466b1e87739d","assets/foyer.css":"21d6e92a0da4dc0c82a0e489982944e208d6ba3ae9602a0e436ed6cae5f86319","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"117ae9b5957957ada20f6a9fc185cc3135ef07797f44abfff9372cbae4949ede","assets/match.css":"555627f2cbb1e646b954ec8a00fb2bd7f4c8118b2cba7b29759fe61a39ba6441","assets/matchroom.css":"307cfe9e9cd5d53215f0324bce49a6ef1578f14139c533f85022a0a3a7b52b06","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"d7c2fa957b441c0466392fa4fab772278c7b13dff711c49213f29ef71e768c6c","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"daac8a8bc2340408b8ab1410dd1b27fbcbc221b9c7508bd3e828b95b2231edc3","assets/pad.css":"86b2202681d673a1e8cfb430378605e17c06dd8eeebf6cf9bf2a213756eee699","assets/play-miss.css":"426f0318d7db5b09c0c17992fb5def0a19dfd9e8363a0f53c6cb8a1b17455e38","assets/players.css":"efb10522d72a2a6681424512e27ff997135d86bcbdcc1d59685713f07373018e","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"e193fb5a3526b6ba5d82b40506c43529494006e9831cc33f2abc950804bd1a32","assets/range.css":"0a3666162a3d08ca4fb62b395c695972c632793a2582ec38a656629b5d339ab5","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"273a4831ca3a259d83464a1f4bc9f2ed6fce66e5aabd3c7d9e3900d41b8e8c38","assets/scorer.css":"0d68f2079584dd1adf3f448c360919614111c2011eb20d46c947463a3974e409","assets/scouting.css":"b57fdd2c948271973006973fd1eef860a2a3a4bd79734a4c571cfe859bebbf55","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"3e429cb4bb26c2125f9afbdac24321524ec29c65b5d558d077def08e82cd8307","assets/treble-table.css":"da31d7cb10ea72892f0b4200b9087d3e2b2e9de55b9701cf89575b4641049bce","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"1efceecebcfce7ab86d8dd70746b9fb35bab0c3fad8c25230dc5963657db7548","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"a9d678c66f9ebdafc3272a5ac1b258b7f442cfe44ada90a84907a9cfa14c4991","src/audio/mix.mjs":"246ad702dc54314ad9753207c951e8bb0cbab6e000fc3b75f81eb9d02773595e","src/audio/room.mjs":"5dad68cbca6fb112e3b510c90ea6a1e09ccb4e2f91ae1b98fd88839fa685569c","src/audio/voices.mjs":"02763a8b0bc60ec761bbf86361f6a7aa416eb98e438c23ab537e9ed589c34874","src/bots.mjs":"fb3f8edd29285749bf49f244d9bc01683b33bb16f72ec7c62792733a6bf82897","src/engine.mjs":"a9bd084f72d0f5c67e5f47838108eebf9bd126890d5b68f1ca2ce1b3cb56cebf","src/game/academy.mjs":"5553c99228f27cc79237e6e130b72e1308db41dd9dd562ec92df3f22b44372bb","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/calls.mjs":"eb135648cf96c67dce5d3a147874545456381e5eb1ff5f3af9f3114842f8631e","src/game/campaign.mjs":"34332a3a5db6ef3dadb0cf32f61ab545dbc57da636b47a17a5bb40e63eda0db6","src/game/chalk-duel.mjs":"a5e314e4f6270150173b9ba73552f4c2c8825dc1efdd76aa31ee81303e373db8","src/game/circuit.mjs":"b859d642255f69fea18daf5a962d1433942ed1246ea1c8bdf2e464e17aa1bc66","src/game/commentary.mjs":"68952c978dee1939ef62ebf21bcce62c2d33640f98091a0efcea8d1bded1c646","src/game/config.mjs":"9d634286cae2a7c424eeca49447aa5bd321ea4041bf1c221fd6438783a566ae7","src/game/delivery.mjs":"76c672a6ed06752cd22cf05aab6909bcd5d8c13b681366f710cf7f1c1c725620","src/game/draws.mjs":"a9eee5ded7fbffaa22ddcc9ca78903aca9468ea5a3b4d7d99a720aacb85723c9","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"5868c4a5f19bff821d36f6fdc531533357d0b08c1e19bb5b44b7dd24225cfb9c","src/game/festival.mjs":"d9199d29f020c1fb1a5284e35754b56a57c44b5bc3189b4ddc63bd5ff580557f","src/game/field.mjs":"7f835081cb6425e6d86f6c6a2c644dd63c2daa10ac98347f5415f94b5e7bc78d","src/game/film.mjs":"242c0ee3789ea58b830e76e6c6cbeb42a56fa06a89ee750b7833e7010027d714","src/game/first-visit.mjs":"b444a804689dfb5ba55c5d1eb687a65c5ddd239979c99dfeff7120d75789b8f6","src/game/footwork.mjs":"040dda2eb6081e5f3c883ac85cb81af1d346baa659928dee9fcd0ab12510c05e","src/game/form-book.mjs":"a0d7411f3b98fa09e6b8e166851575070224ec9d7004f08c1570274ae65d1789","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"1f37668256a1fd73782989dc7874527b9cb7d28c00f31746561b8f5efe859b23","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"35353bcc3964b801fa9e0cd4ff08716895591988608e3727259a8b770f0bba42","src/game/lessons.mjs":"29e4eb00a046cca8d0b0aa08379c55c9167cf2fec8cf549366351ce1f409f925","src/game/lie.mjs":"92dd5ca07eaf8dd13b89c530b92869508b72c1e98f39b878c390b6858f3a5f2a","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"c3b5c65a84b4087d6bdeb3fbeab8504138c13a91315b0b0b4d0c04054aa99071","src/game/markers.mjs":"8cdae23657c090d531aae7fdceee4fae740c518f26c8a2644418f8a364f555b8","src/game/mastery.mjs":"e252aa00a159bcde30d4c34ff35f9377b2f57cf59b87b70576389376527d09ce","src/game/orders.mjs":"4306382896b020ba419b7ba05518138a03dbd2c11a24c614094a9b548191a6d0","src/game/pad-input.mjs":"238c3b032da1782442f952f9294a4694b6239c391aae2d92117ff2c8f587cec1","src/game/perfect.mjs":"7e4513a82d5d5e80054254acaf1012a912188261b11b5e90d32c5092e329fa9c","src/game/physical.mjs":"aecab07c4d933ea715d7c05fe85e227afcdd56b4de104357fa5f535bff0bfcf8","src/game/placement.mjs":"03fb6c62bde900c283251ad07d046c527bf094fc8f9a7b09272feed9ff277cbb","src/game/play-miss.mjs":"799d112a51133d83266b01b9954760be6e1bd906e8c218edf0ae39a68a670937","src/game/practice-book.mjs":"398977eaa6936c4648d0e9685b047fca1932fbdfa02f4718651fd62fd36f2820","src/game/programme.mjs":"808ec6fac3b46d1ff19fa97929cff199c0669a1a1b7b876617f724875d8b6a88","src/game/race.mjs":"db54bd98e9fe1f69c7cceecb758b808f98cd048d12f74843d377400715dd4380","src/game/range.mjs":"9540462f5ae2bc9415227ff5f6c8c580abb19878cda24df5145bcc797d0a111c","src/game/review.mjs":"4ef631fa0e20b035adfe8b59a650ccb0343cc0397c84956d5c080e0c892c13f3","src/game/rival-kit.mjs":"aedbbce75c3317b478832decaf1a10a1cb8e7014520c650c26e4e5b152a79a07","src/game/rivalry.mjs":"73dcdae70a01db93976a49a37565bf840fb2ce34ffcf6b0b621fe2d64d56f53a","src/game/route-book.mjs":"4c03cd7e39fa59aef17b982681a9b03f152b39d515e3344bd368d43a82053927","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"8a0f3e3b9989aacaccb5e9c9e4193c6a4a8d82fb45affbdd4137af31ea114572","src/game/same-double.mjs":"8206b570086bf9f560ffee2a40e3cc3188a8a869f8220d254557bd4463716535","src/game/scorecard.mjs":"218884d29242b47359954b2f3f23f969cc482bb46562d6207cfca243d59b7cec","src/game/scouts.mjs":"82cc45c0348b759f5590d35c7cff81e39dc9426f8a19dbcf4aec2cd9129c1d13","src/game/season.mjs":"5e41457dc8f9d7ef3afb18d2a7052c3664d79b2f7475356ac7106d61f007d021","src/game/splits.mjs":"7b05bfdde015d485e0ae8bd8491c2e30029cc5554a2388e5acea82e5a5d8303d","src/game/tactics.mjs":"c7597c248ab862aa072e0506d455938ccf2afbdc250efa4a48b3b6176331212e","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"e77e23e6ccbfc5fff0260ad7c86f9e01adab634913e5bc2b9c000f79f5d0c088","src/game/treble-table.mjs":"3174c15bffedf6101b186b37ff47c638df10329c1c52e49d055e3292d15be564","src/game/trophies.mjs":"191cdbf418a37fc6e33a21ed424b81cdb8ca0b053b8ebf6bb5ecbea9b346b21e","src/game/visit-pace.mjs":"c8fade7cb3fb5d0caa3200084d70602f0509c4f828b84f94507c8513c5b632e9","src/game/visitors.mjs":"107674e25efe0405c3da7dd42a8e688ae46eb51d8f4f3a4574c3ce09aadd6e0d","src/game/wire-call.mjs":"412039691603419f98b0d655a35fc85c17198cdc1a0d1ef9d8eaea4f2b7a3c26","src/main.mjs":"f1e44441bef8ec10d412d1dd8eb9b9fdb1c277436620521b8fc9b1dfa7db8398","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"5f4f5adb269c96e2ba6f9c07eeae4c9b4446f173d266798f591e5a4a1ffafc42","src/render/backroom.mjs":"53ef71decfdf36dd238028bc95a1a21bdb34943a6f187c6956c40ebb4fccfe0b","src/render/baize.mjs":"ccfff295e265248b8ff0fa72756964ed066284f216533b047969f59fe2b0fc54","src/render/board-kit.mjs":"40941ef3967d9e5fec1f0f0e15146e774ed78dc28a052419bb9aaf5f803ce337","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"5fc8d597242429d7c9e206f93075795d098795adfe37f9631d6c32d59a1e976b","src/render/booth-cast.mjs":"99fdf9bf742320dfe02d172e5ebb09617cce942e99dfd74d58ebda0a93f946e0","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"932a477261b7d913d062de4dbc9a6af1fc5c8dbdf02e70b263e6b77f13e590d2","src/render/booth-set.mjs":"ab28ec8a1f1be2137d1252793949c6a928aeeb17e82375f98c43fc1b254a137e","src/render/booth.mjs":"ca678b01e79dcbc101cb14d44dcbaab89662a0ea5f519b950ce82ac7dc85771b","src/render/changeover.mjs":"b44db23f53c610c09eed4d42b3825c185e8d3a579f99afe62449489c01270c60","src/render/collect.mjs":"4d0033604a1917bbc137a72eeea685fbaebb456411edee93f6a1cf12bbdeb5a6","src/render/dart-rig.mjs":"a8e2428de2acdf927c150bfc80b1741424b0fcdd21ac93074e49ebaf63cf855f","src/render/decider.mjs":"aa7879e37ba4afcc9d0f64a79fea92a3ad81aaad1b7545d533e5bcb188c83863","src/render/digits.mjs":"c6c3ab19d8a40fdf1b74b384b56658fb2970fbe271175f4a3fbe81051206ce1e","src/render/drape.mjs":"d74bce3c92a6247237ce89097bdd0cfd14439ef0da69ac581bb732301e1f830d","src/render/entrances.mjs":"9db1cd345d296a460a35138beef3e298bf7fc5dc3d43129c5d52a13837ec6dfe","src/render/face.mjs":"e21a6ed21766b454f171de94a4f1c2e20213df10d5500860bc37b02ed853a618","src/render/fit.mjs":"ee979960f2268ac659cbe98dd8e51757dec3a9ff0a7420a24d08843a0af5c652","src/render/flight.mjs":"686b29b8a0bb17b08b86f796fa974d939dd28853ff4e9c171b40c7be4a55288d","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"83e3dcfc8875ad65c14f1177d7362d3ca4588dd0511a63f9941a27c76030e0fb","src/render/grip.mjs":"9dd07c1f01d25fed2b3c7608c619e788cc8987a3dd9d62b1bed4b18e14fadbd8","src/render/groom.mjs":"847e466f38d95631ce71ba0006e55d493813b56fb516bc25ce209df8cebfe6a8","src/render/hand.mjs":"4754acc100e04b54ec2879b9c9123fc5809ae4105df11dc85f168b2470b0dbbe","src/render/impact.mjs":"25e6d4a8e96d18a69ba1e109459c08a669f14cca8e035e223b8c2f71a8d3d6ae","src/render/jersey.mjs":"dface519475ec99c5b18b62466a219a073b1504cf8be767ad4e022cc537f4855","src/render/keepsakes.mjs":"688ca20fc80e0a9c7de94abce142dda7889387cc84dbdf3055fa648d4bf95e9c","src/render/kit-light.mjs":"af9fe4ae88ac388d151b8f942b5b755118175ed2f61cf6d06d7135b01b863d99","src/render/kit.mjs":"03d25b993d2ea04bd182fa72dbb01540a6af029856f63638c125784978e8f168","src/render/landing-lens.mjs":"394e02ae48c8a1da8d557100bf763a34c462c8c5f425af223f8a7504bffed8b9","src/render/lane-flight.mjs":"6efb8ee6081ecd41d23a6f7640976e5bbdf2f953df02dfb058a7298429cbbe81","src/render/lie-camera.mjs":"f26ba48452086330cd6bfecef853dde2e61a08d33951a59e64b2636d641cd6dc","src/render/lighting.mjs":"67fb51d4ced54b7f50ad63950d06cd163b1d7fbf64adce8595aea93c922ad00a","src/render/limbs.mjs":"bfc7cf6f09510843ac380d728803638bd26de26b2489f54024cab334a7f5f0a5","src/render/marker.mjs":"0bc65eb919fc9e587d7c52bc93932f20656f36d3db77aedd4a0953415ca0cef8","src/render/mini-studio.mjs":"d9ff0ad0ca1aa83c49ac3bda127b2af26a74db46ec2845743023d4b06a9c51a7","src/render/mounts.mjs":"d53e34966685ab6dcb87625b41b521f5452bcacd6b4befdee615a2894a2684f4","src/render/number-ring.mjs":"8ce269bccb1fbfb324f2d547de5fefc836acec41a6d3302429fc61f53155371b","src/render/paint.mjs":"afc42a6be22c5ebfddd8909f18b736c24ec4e9d545aa6b2a4367e33b4e693261","src/render/pavilion.mjs":"79f8220bf978fffd4aebc09ebc676f76de9c2093139db74f94534decd1ee50cf","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/players.mjs":"d6533169c9c17e83e9c8216b4a3b3bf83a737e2915c340db9472f202fe012421","src/render/posture.mjs":"16c7ca3662d51c805795a71e780a21bbf0352f42e6501ef8905f7e53e084b32a","src/render/props.mjs":"8fb6dd2d1d4f8161dc52520762fce26918cfb9142dd203619dda176f95fdfe37","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"dc38ba9d184056a3821aef2c888ac50e4a8bcd76c4c7a81011c53ee65c513644","src/render/result-lens.mjs":"3b6c796033028794223499b73f40698e0bcbe91f1f22a04e561ee5e0c17e00a3","src/render/riff-hair.mjs":"0e1c2d9bccb371a843190a6d33b11d63e8d4b5170503e11cdc637e6177a1db95","src/render/rival-dart.mjs":"0c635725f00ec187373ce481d624459d30407f274e17345566362634d968a297","src/render/runway.mjs":"ccfab462f1e0aa2d99b707b60e7bde8b2a02fb143350a8257cbecb93ebe4f4f8","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"92c96d9133d42de1067097cbbf424287eb9caa3fbf82861c3e0c9f54821e9abd","src/render/souvenirs.mjs":"fe5df0046251547e95867c4f28ac290ef6a5d8ad8539392fb54145f7b9139680","src/render/stroke.mjs":"a66d0b3bdb67fd694e29398519b7a4ccb1a77dffb18fe832a65d8e4c9ea4ff1a","src/render/suspension.mjs":"b88225f6df684a56402cbbf5a5abc4b53642359b5cc517b79f30ff2d846d2981","src/render/tailor.mjs":"cb497f6ee3c546a00682164ab1118a58dc02fbb15203c2fe10effba16e2321ab","src/render/terrace.mjs":"56f8e16d0275106e6cff9ce4f3b6222c6d57c5398229e785dcdd1c1b8dde271b","src/render/textiles.mjs":"743da841fb90889c25834d148e5d5b2f6b11c0a7bbb9a1f3520b07f7656ccf25","src/render/textures.mjs":"8d2bb46fbaa6893718dd3334f5778e976f8789651f4c9061b886a213ef7808f6","src/render/trousers.mjs":"569119fd9851b3e8fd93cf021761b172e43a0e892cc4c314360f5fd0a6b8bd3a","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"90f76307fd6612ca47e4bc43e0874129fdcc6e213d0a0fdf5abff236b8ce5748","src/ui/academy.mjs":"8c026e83766ab112c407f86bc9870540c2a34c5a674f8420d8ef6ba7088b103c","src/ui/banter.mjs":"8d0a32f73b7e1229027e9a7c828f06ab8c49263fefc5c01149609cbacba53130","src/ui/bulletin.mjs":"c473d534644aebf988f0023fc1ef6b2b74e37bd58a64d9fc7b6bca6cd4713c74","src/ui/cabinet.mjs":"254d4a053d2513a29cf9dececfaf890714ee1da3893df65e533377f302ced225","src/ui/call-film.mjs":"1a16fe79f491ac5679a004849c0c7a6eccdf6dc24276c7f68246be943558de4a","src/ui/campaign.mjs":"6e520ae42d1629c8fe39ba59f10923605ff46090d80d23f18b20cadb943b5648","src/ui/cast.mjs":"2b66829a2923939e42a14aafdd7af83982bcc58bfcf56ddfbbd94dbe7fd8a47b","src/ui/chalk-duel.mjs":"c55c32ca1a643433639a72844db0e587d77f307f3d015eb8fac14b57b9d33226","src/ui/chalker.mjs":"7146c7d9db54ffc97ffeeecc5fc3cffcf375febf93d40ce30f85ad70769aa52d","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/club.mjs":"83886d5ddeec261971001796eb37d8a5420c84a05f156749b22af0e2a19020cf","src/ui/collection.mjs":"9a98c059dcee2bc1d6eacf75ac82b4cd762ac430aefb71b3c7d133aad12a93eb","src/ui/commentary.mjs":"c1c207b240e9b422e7f9c83ea04bc667f43e4878f650870f1c385be16e001a0a","src/ui/cover-view.mjs":"59e8353654ff5d336c7ff30ce143380c6da8c23ced606daa46bdf9a9343d0a15","src/ui/daily.mjs":"52cce1b4df25081473ee30f40903bf048821fd09d8dbefffcb08adb3c9daac0f","src/ui/diary.mjs":"3cf70f6cdaf5b7f1bc607063c6cc3e8a726d6dd72f13cf1c45f787badcc049bd","src/ui/events.mjs":"6ceb4dbe6ce8fc37e3baaddc4d9056d6b497f00c2677219c4c569dd0a9dd95ea","src/ui/festival.mjs":"561aa4f004508a796313a0a8a7b3ddd2263f94b9ae5201431197ecff4f731100","src/ui/film-study.mjs":"61550b5d000e2909df446573df95706e7784577b5ee10c8ddd9235d3ab921838","src/ui/film.mjs":"cf5a1d5beb124d001829254a3b1b7842353dae18a3683e5a011d385edb9d0d2d","src/ui/first-visit.mjs":"244a799618a78e47adf3d5c1ac25a6a7686d087bf7b50cca810b19340835d8e4","src/ui/footing.mjs":"fb19b915e6e53e553b42ca3d3af3bdf68e6a53f17303d6c78be4e7b88580f6e5","src/ui/form-book.mjs":"90bb1037630d5d900b66d73dfb7aeeedcedf9777ea33bc3ba4f60f555df04d99","src/ui/foyer.mjs":"e06f1dedcb39567190954c0b7d44c854318898ffb37673e775d699236e0e3f29","src/ui/gamepad.mjs":"a65eb296ff279f6714deb22ee94f1ce4ca71ea3c1f99edbb8b20ea728d053ab6","src/ui/gear.mjs":"f6fac923d3147c4a0505008a1a9ad3e4a8ae3a6e7f3745cd50f67117c2413fdf","src/ui/golden44.mjs":"bcbbc0fd56510ddacc4c683c1b85f9b1a2af4a5da777e69379e62e36365f4f37","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/home-spot.mjs":"8ae6d840a214514fa1aabb3d49e41b6510e898659ca15d6a85fabd4f5c4e88c6","src/ui/input-desk.mjs":"8cd6c2336acad6eebee95707a9a84aa9267f8368db34e1cda599a66cf05d34ae","src/ui/interval.mjs":"247a0e66f7ea32c8afe6d907e85be93840725d01c439e93ee8291ac889e225ab","src/ui/lesson-guide.mjs":"3268de903d95f6785bf47df9f73c5b0b432c1347cf12ee251bece1ff04e97551","src/ui/lie.mjs":"8e5f71ae7e8f96ffcca25052653285c6d526b18575e8acff63ec08e2e4b35a2f","src/ui/locker.mjs":"33d1dc96ac9122086310054fcad87f1b4db1c8d98ad06edf225c7af561fff29c","src/ui/matchroom.mjs":"00c8cf914f501cd6e0de979e6b5d45f2bdb4312963299d15320bc5786c21e41b","src/ui/optic.mjs":"aa77802f9659132eac7e12729c8ba106d095541bd8408214ff47ef4e5ec515e8","src/ui/pad-nav.mjs":"cee3173a822d2d7eb845f12a58a19d78207dc41a5e532bfc9d01f2e4fe4b3a2d","src/ui/pause.mjs":"fc59b7c23baa9f593b0f319b4edc8512fce6fc84da3540a42635e87481f32b3e","src/ui/perfect.mjs":"d24f06fbac00cbc343681ec7899e3159fd66c237b5e3ac863af3d19493115875","src/ui/play-miss.mjs":"b90619c2f4c2e5c596a7e802ed9f33ff14b3830369a6b891f165abcca6583963","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/pub-modes.mjs":"14c00b5a9313e44b2ced239a349bc2fb21e24bc056c327fd71d797cba1be1fb7","src/ui/range.mjs":"8cb6389e01bdd81c5a6e79f64ce19e1dc5ef9757e176e017db9c56922d3c4584","src/ui/real-oche.mjs":"ec46c8fba0b03354d3604b224a8fadc0e8bffc84c15bc522841126be1a7b709f","src/ui/rehearsal.mjs":"6fa7bb570f536d13f216bed784b185eacb87b02361b51a80ab5ea9c2ef6dbeb3","src/ui/review.mjs":"2d2888fa1d920b96774d5ff31779271d18b3cf663307f092725f1698d09dda18","src/ui/roster.mjs":"9388b50004065764250913bc263033044c56d0607c7102fe7953b31235c4234f","src/ui/scorecard.mjs":"8698d200414d30edc7cd7702a0747a02f4b182ccd73935b5f65d5492da8b2365","src/ui/scorer.mjs":"dabfc7cace603aa0463542497500fa6fe46f7e245fb36021da060bea7d724795","src/ui/season.mjs":"59dae52e709ad5a14f3707571ae394b92307fb01375001e63cc4ac4849cd3406","src/ui/sight.mjs":"8a875eb55760797fa7b08f4bfd1dd86de8213e5810641e38d9642c4bfb043655","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"3bab340451104505d291fa1030b4ae2dcc2ff79186e53424a9db7b7e1b2150c6","src/ui/stance.mjs":"92d54a74189540b6ea51ca4a735a18341075d6820feca1aca6b3ba49a6188cb7","src/ui/transfer.mjs":"665d9826ce2b216f78674256dd60840fa3a10045665a6ac01622d60fb1081b2f","src/ui/treble-table.mjs":"8c675339af476acd16d9c9514d6606827e452b012818482964c226bd1b91df0c","src/ui/trev-portrait.mjs":"9f4b097138209925f6c390a1a6a4a3fa9c364bffca276ff7d675b6f9c83a50a4","src/ui/trophies.mjs":"0364e0e6f60552260096217c762da97f4b8a7c1654deff11a26e57a33d168936","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"4c4035d2dd36390f324f79e6e4aa2d7d0bea3dea0cc031bb175b7216182f2511","src/ui/visit.mjs":"673ad08e88eb725e5e30d61367d6a1f38be416877d31ac6f025ccc6fbcea0901","src/ui/wire-call.mjs":"5938d5ec05daa39c065c04f697b9ed24f90a9a7e9fdf4629d9e5d5b515a0a51d","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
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
